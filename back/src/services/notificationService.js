import db from '../models/index.js';

const { Notification, SelectionPeriod, Film, User } = db;

const safeString = (value, fallback = '') => {
  if (value === null || value === undefined) return fallback;
  const text = String(value).trim();
  return text || fallback;
};

const getLatestSelectionPeriod = async () => {
  try {
    return await SelectionPeriod.findOne({ order: [['endDate', 'DESC']] });
  } catch (error) {
    console.error('Erreur chargement periode de selection:', error);
    return null;
  }
};

const isSelectionOfficialLocked = async () => {
  const period = await getLatestSelectionPeriod();
  return Boolean(period?.isLocked);
};

const buildSelectionNotification = (film) => {
  const title = 'Selection officielle confirmee';
  const name = safeString(film?.title, 'Votre film');
  const content = `Votre film "${name}" (ID ${film?.id}) est officiellement selectionne.`;
  return { title, content, type: 'INFO' };
};

const buildModerationNotification = (film, actionLabel) => {
  const title = 'Action de moderation';
  const name = safeString(film?.title, 'Votre film');
  const action = safeString(actionLabel, 'modere');
  const content = `Votre film "${name}" (ID ${film?.id}) a ete ${action}.`;
  return { title, content, type: 'WARNING' };
};

const buildComiteCommentNotification = ({ film, comment, comiteMemberId }) => {
  const title = 'Nouveau commentaire du comite';
  const name = safeString(film?.title, 'Votre film');
  const memberLabel = comiteMemberId ? `Membre ${comiteMemberId}` : 'Un membre du comite';
  const trimmedComment = safeString(comment);
  const preview =
    trimmedComment.length > 240 ? `${trimmedComment.slice(0, 237).trim()}...` : trimmedComment;
  const content = `${memberLabel} a laisse un commentaire sur votre film "${name}" (ID ${film?.id}). "${preview}"`;
  return { title, content, type: 'INFO' };
};

const getDirectorEmail = async (film) => {
  if (film?.director_email) return film.director_email;
  if (film?.user_id) {
    const user = await User.findByPk(film.user_id);
    return user?.email || null;
  }
  return null;
};

const sendEmail = async ({ to, subject, text }) => {
  if (!to) {
    return { ok: false, skipped: true, reason: 'missing_recipient' };
  }

  if (!process.env.NOTIFICATIONS_EMAIL_WEBHOOK_URL) {
    console.info('[email:mock]', { to, subject, text });
    return { ok: true, mocked: true };
  }

  try {
    const response = await fetch(process.env.NOTIFICATIONS_EMAIL_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ to, subject, text }),
    });

    if (!response.ok) {
      const details = await response.text();
      return { ok: false, error: `email_webhook_error_${response.status}`, details };
    }
    return { ok: true };
  } catch (error) {
    return { ok: false, error: 'email_webhook_exception', details: error?.message };
  }
};

const createNotificationIfMissing = async ({ userId, type, title, content }) => {
  if (!userId) {
    return { created: false, skipped: true, reason: 'missing_user_id' };
  }

  const existing = await Notification.findOne({ where: { user_id: userId, title, content } });
  if (existing) {
    return { created: false, notification: existing, skipped: true, reason: 'already_exists' };
  }

  const notification = await Notification.create({
    user_id: userId,
    type,
    title,
    content,
    read_at: null,
    created_at: new Date(),
  });

  return { created: true, notification };
};

const notifySelectionOfficial = async (film) => {
  const notification = buildSelectionNotification(film);
  const creation = await createNotificationIfMissing({
    userId: film?.user_id,
    type: notification.type,
    title: notification.title,
    content: notification.content,
  });

  if (creation.created) {
    const email = await getDirectorEmail(film);
    await sendEmail({
      to: email,
      subject: notification.title,
      text: notification.content,
    });
  }

  return creation;
};

const notifyModerationAction = async (film, actionLabel) => {
  const notification = buildModerationNotification(film, actionLabel);
  const creation = await createNotificationIfMissing({
    userId: film?.user_id,
    type: notification.type,
    title: notification.title,
    content: notification.content,
  });

  if (creation.created) {
    const email = await getDirectorEmail(film);
    await sendEmail({
      to: email,
      subject: notification.title,
      text: notification.content,
    });
  }

  return creation;
};

export const notifyDirectorComment = async ({ film, comment, comiteMemberId }) => {
  const normalizedComment = safeString(comment);
  if (!film || !normalizedComment) {
    return { skipped: true, reason: 'missing_data' };
  }

  const notification = buildComiteCommentNotification({ film, comment: normalizedComment, comiteMemberId });
  const creation = await createNotificationIfMissing({
    userId: film?.user_id,
    type: notification.type,
    title: notification.title,
    content: notification.content,
  });

  if (creation.created) {
    const email = await getDirectorEmail(film);
    await sendEmail({
      to: email,
      subject: notification.title,
      text: notification.content,
    });
  }

  return creation;
};

export const notifyFilmStatusChange = async ({ film, status, previousStatus }) => {
  if (!film || !status) return { skipped: true, reason: 'missing_data' };
  if (previousStatus && String(previousStatus).toUpperCase() === String(status).toUpperCase()) {
    return { skipped: true, reason: 'status_unchanged' };
  }

  if (status === 'SELECTED') {
    return notifySelectionOfficial(film);
  }

  if (status === 'REFUSED') {
    return notifyModerationAction(film, 'refuse');
  }

  return { skipped: true, reason: 'status_not_notified' };
};

export const notifyOfficialSelections = async () => {
  const films = await Film.findAll({ where: { selection_status: 'SELECTED' } });
  const results = [];
  for (const film of films) {
    const result = await notifySelectionOfficial(film);
    results.push({ film_id: film.id, ...result });
  }
  return results;
};

export const selectionIsLocked = isSelectionOfficialLocked;
