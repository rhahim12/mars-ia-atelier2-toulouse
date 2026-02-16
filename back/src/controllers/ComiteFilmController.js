import db from '../models/index.js';
import { notifyDirectorComment, notifyFilmStatusChange } from '../services/notificationService.js';

const { Film, ComiteListItem, Comments, Annotation, FilmRating } = db;

const parseUserId = (req) => {
  const raw =
    req?.user?.id ??
    req?.headers?.['x-user-id'] ??
    req?.query?.user_id ??
    req?.body?.user_id;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : null;
};

const normalizeStatus = (value) =>
  String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();

const mapStatus = (value) => {
  const normalized = normalizeStatus(value);
  if (['selected', 'selectionne', 'selectionnee'].includes(normalized)) return 'SELECTED';
  if (['refused', 'refuse', 'refusee', 'rejected'].includes(normalized)) return 'REFUSED';
  if (['to discuss', 'to_discuss', 'a discuter', 'discussion'].includes(normalized)) {
    return 'TO_DISCUSS';
  }
  if (
    ['not seen', 'not_seen', 'non visionnee', 'non visionne', 'submitted', 'pending'].includes(
      normalized
    )
  ) {
    return 'SUBMITTED';
  }
  return null;
};

export async function updateComiteFilmStatus(req, res, next) {
  try {
    const userId = parseUserId(req);
    if (!userId) {
      return res.status(401).json({ error: 'UNAUTHORIZED', message: 'user_id required' });
    }

    const filmId = Number(req.params.filmId);
    if (!Number.isFinite(filmId)) {
      return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'film_id required' });
    }

    const status = mapStatus(req.body?.status);
    if (!status) {
      return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'status invalid' });
    }

    const film = await Film.findByPk(filmId);
    if (!film) {
      return res.status(404).json({ error: 'NOT_FOUND', message: 'film not found' });
    }

    if (status === 'SELECTED' || status === 'REFUSED') {
      await ComiteListItem.destroy({
        where: { comite_member_id: userId, film_id: filmId },
      });
    }

    const previousStatus = film.selection_status;

    await film.update({
      selection_status: status,
      updated_at: new Date(),
    });

    try {
      await notifyFilmStatusChange({ film, status, previousStatus });
    } catch (notifyError) {
      console.error('Erreur notification selection/moderation:', notifyError);
    }

    return res.status(200).json({
      film: typeof film.toJSON === 'function' ? film.toJSON() : film,
    });
  } catch (error) {
    return next(error);
  }
}

export async function getComiteFilmReview(req, res, next) {
  try {
    const userId = parseUserId(req);
    if (!userId) {
      return res.status(401).json({ error: 'UNAUTHORIZED', message: 'user_id required' });
    }

    const filmId = Number(req.params.filmId);
    if (!Number.isFinite(filmId)) {
      return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'film_id required' });
    }

    const [rating, comment, annotation] = await Promise.all([
      FilmRating?.findOne?.({ where: { film_id: filmId, comite_member_id: userId } }),
      Comments?.findOne?.({ where: { film_id: filmId, jury_user_id: userId } }),
      Annotation?.findOne?.({ where: { film_id: filmId, comite_member_id: userId } }),
    ]);

    return res.status(200).json({
      score: rating?.score ?? null,
      comment: comment?.content ?? null,
      annotation: annotation?.content ?? null,
    });
  } catch (error) {
    return next(error);
  }
}

export async function upsertComiteFilmReview(req, res, next) {
  try {
    const userId = parseUserId(req);
    if (!userId) {
      return res.status(401).json({ error: 'UNAUTHORIZED', message: 'user_id required' });
    }

    const filmId = Number(req.params.filmId);
    if (!Number.isFinite(filmId)) {
      return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'film_id required' });
    }

    const film = await Film.findByPk(filmId);
    if (!film) {
      return res.status(404).json({ error: 'NOT_FOUND', message: 'film not found' });
    }

    const { score, comment, annotation } = req.body || {};
    let shouldNotifyDirectorComment = false;
    let commentForDirectorNotification = null;

    if (score !== undefined && FilmRating) {
      const existingRating = await FilmRating.findOne({
        where: { film_id: filmId, comite_member_id: userId },
      });

      if (score === null) {
        if (existingRating) {
          await existingRating.destroy();
        }
      } else if (existingRating) {
        await existingRating.update({ score });
      } else {
        await FilmRating.create({ film_id: filmId, comite_member_id: userId, score });
      }
    }

    if (comment !== undefined && Comments) {
      const existingComment = await Comments.findOne({
        where: { film_id: filmId, jury_user_id: userId },
      });
      const previousComment = existingComment?.content ?? null;
      const commentChanged = comment !== previousComment;

      if (comment === null) {
        if (existingComment) {
          await existingComment.destroy();
        }
      } else if (existingComment) {
        if (commentChanged) {
          await existingComment.update({ content: comment });
        }
      } else if (commentChanged) {
        await Comments.create({ film_id: filmId, jury_user_id: userId, content: comment });
      }

      shouldNotifyDirectorComment = comment !== null && commentChanged;
      commentForDirectorNotification = comment;
    }

    if (annotation !== undefined && Annotation) {
      const existingAnnotation = await Annotation.findOne({
        where: { film_id: filmId, comite_member_id: userId },
      });

      if (annotation === null) {
        if (existingAnnotation) {
          await existingAnnotation.destroy();
        }
      } else if (existingAnnotation) {
        await existingAnnotation.update({ content: annotation });
      } else {
        await Annotation.create({
          film_id: filmId,
          comite_member_id: userId,
          content: annotation,
        });
      }
    }

    if (shouldNotifyDirectorComment) {
      try {
        await notifyDirectorComment({
          film,
          comment: commentForDirectorNotification,
          comiteMemberId: userId,
        });
      } catch (notifyError) {
        console.error('Erreur notification commentaire comite:', notifyError);
      }
    }

    const [rating, commentRow, annotationRow] = await Promise.all([
      FilmRating?.findOne?.({ where: { film_id: filmId, comite_member_id: userId } }),
      Comments?.findOne?.({ where: { film_id: filmId, jury_user_id: userId } }),
      Annotation?.findOne?.({ where: { film_id: filmId, comite_member_id: userId } }),
    ]);

    return res.status(200).json({
      score: rating?.score ?? null,
      comment: commentRow?.content ?? null,
      annotation: annotationRow?.content ?? null,
    });
  } catch (error) {
    return next(error);
  }
}
