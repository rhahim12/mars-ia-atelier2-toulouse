// Validation des variables d'environnement au demarrage.
if (!process.env.RESEND_API_KEY) {
  console.warn('[email] RESEND_API_KEY missing in environment, email sending is disabled.');
} else if (!process.env.RESEND_API_KEY.startsWith('re_')) {
  console.warn('[email] RESEND_API_KEY looks invalid (expected prefix "re_").');
}

if (!process.env.RESEND_SEGMENT_ID) {
  console.warn('[email] RESEND_SEGMENT_ID missing in environment, contact sync and broadcasts are limited.');
}

const SEGMENT_ID = process.env.RESEND_SEGMENT_ID;
let resendClientPromise = null;

const providerUnavailable = (details) => ({
  code: 'EMAIL_PROVIDER_UNAVAILABLE',
  message: 'Email provider is unavailable.',
  details: String(details || 'unknown error'),
});

const toResultError = (error) => {
  if (!error) return providerUnavailable('unknown error');
  if (typeof error === 'string') return providerUnavailable(error);
  if (error.code && error.message) return error;
  return providerUnavailable(error.message || String(error));
};

const getResendClient = async () => {
  if (resendClientPromise) return resendClientPromise;

  resendClientPromise = (async () => {
    if (!process.env.RESEND_API_KEY) {
      throw new Error('RESEND_API_KEY is missing');
    }

    const { Resend } = await import('resend');
    return new Resend(process.env.RESEND_API_KEY);
  })();

  return resendClientPromise;
};

// Sends a transactional email through Resend.
export const sendEmail = async ({ to, subject, html }) => {
  try {
    const resend = await getResendClient();
    const response = await resend.emails.send({
      from: 'Mars.AI <newsletter@resend.dev>',
      to,
      subject,
      html,
    });

    if (response?.error) {
      return { success: false, error: toResultError(response.error) };
    }

    return { success: true, data: response?.data ?? response };
  } catch (error) {
    console.error('[email] Error sending email:', error);
    return { success: false, error: toResultError(error) };
  }
};

// Adds a global Resend contact and attaches it to a segment.
export const addContact = async ({ email, firstName, lastName, segmentId }) => {
  try {
    const resend = await getResendClient();
    const sid = segmentId || SEGMENT_ID;
    const response = await resend.contacts.create({
      email,
      firstName,
      lastName,
      unsubscribed: false,
      ...(sid ? { segments: [{ id: sid }] } : {}),
    });

    if (response?.error) {
      return { success: false, error: toResultError(response.error) };
    }

    return { success: true, data: response?.data ?? response };
  } catch (error) {
    console.error('[email] Error adding contact:', error);
    return { success: false, error: toResultError(error) };
  }
};

// Creates and sends a newsletter broadcast to a segment.
export const sendBroadcast = async ({ subject, html, name, segmentId }) => {
  try {
    const resend = await getResendClient();

    const createResponse = await resend.broadcasts.create({
      segmentId: segmentId || SEGMENT_ID,
      from: 'Mars.AI <newsletter@resend.dev>', // Doit correspondre à un domaine vérifié
      subject,
      html,
      name: name || subject, // Nom interne pour le dashboard Resend
    });

    if (createResponse?.error) {
      return { success: false, error: toResultError(createResponse.error) };
    }

    const broadcastId = createResponse?.data?.id;
    if (!broadcastId) {
      return { success: false, error: providerUnavailable('Missing broadcast id in provider response') };
    }

    // 2. Envoi du broadcast
    const sendResponse = await resend.broadcasts.send(broadcastId);
    if (sendResponse?.error) {
      return { success: false, error: toResultError(sendResponse.error) };
    }

    return { success: true, data: sendResponse?.data ?? sendResponse };
  } catch (error) {
    console.error('[email] Error handling broadcast:', error);
    return { success: false, error: toResultError(error) };
  }
};

