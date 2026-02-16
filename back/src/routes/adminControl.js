import express from 'express';
import authMiddleware from '../middleware/auth.js';
import db from '../models/index.js';
import validateRequest from '../middleware/validate.js';
import { z, idParam, safeLongTextOptional } from '../validation/common.js';

const {
  sequelize,
  User,
  Film,
  Comments,
  FilmRating,
  Collaborator,
  ModificationRequest,
  Notification,
} = db;

const router = express.Router();

const idParams = z.object({ id: idParam }).strict();
const reviewBodySchema = z
  .object({
    decision: z.preprocess(
      (value) => (typeof value === 'string' ? value.trim().toUpperCase() : value),
      z.enum(['APPROVE', 'REJECT'])
    ),
    reason: safeLongTextOptional(1500),
  })
  .strict();

const toBoolean = (value) => {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return value === 1;
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    return ['true', '1', 'yes', 'on'].includes(normalized);
  }
  return false;
};

const toLimit = (value, fallback = 100) => {
  const parsed = Number.parseInt(String(value ?? '').trim(), 10);
  if (!Number.isFinite(parsed) || parsed <= 0) return fallback;
  return Math.min(parsed, 500);
};

const parseUserId = (req) => {
  const raw =
    req?.user?.id ??
    req?.headers?.['x-user-id'] ??
    req?.query?.user_id ??
    req?.body?.user_id;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : null;
};

const requireAdmin = async (req, res, next) => {
  try {
    const userId = parseUserId(req);
    if (!userId) {
      return res.status(401).json({ error: 'UNAUTHORIZED', message: 'user_id required' });
    }
    const user = await User.findByPk(userId);
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ error: 'FORBIDDEN', message: 'admin role required' });
    }
    req.adminUser = user;
    return next();
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

const parsePayload = (value) => {
  try {
    return JSON.parse(String(value || '{}'));
  } catch {
    return {};
  }
};

const splitTokens = (value) =>
  String(value || '')
    .split(/[,\n;|/]+/)
    .map((item) => item.trim())
    .filter(Boolean);

const incrementMap = (map, key, amount = 1) => {
  const normalized = String(key || '').trim();
  if (!normalized) return;
  map.set(normalized, (map.get(normalized) || 0) + amount);
};

const mapToTopArray = (map, limit = 10) =>
  [...map.entries()]
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
    .slice(0, limit);

router.use(authMiddleware, requireAdmin);

router.get('/stats', async (req, res) => {
  try {
    const films = await Film.findAll({
      attributes: ['id', 'country', 'ai_tool_name', 'music_credits', 'director_social_links'],
      raw: true,
    });
    const [commentCount, ratingCount] = await Promise.all([Comments.count(), FilmRating.count()]);

    const countryMap = new Map();
    const aiToolsMap = new Map();
    const musicMap = new Map();
    const socialPlatformMap = new Map();

    let socialProfilesWithLinks = 0;

    for (const film of films) {
      incrementMap(countryMap, film.country || 'Non renseigné');

      splitTokens(film.ai_tool_name).forEach((tool) => incrementMap(aiToolsMap, tool));
      splitTokens(film.music_credits).forEach((music) => incrementMap(musicMap, music));

      const social = String(film.director_social_links || '').trim();
      if (social) {
        socialProfilesWithLinks += 1;
      }

      const lowered = social.toLowerCase();
      if (!lowered) continue;
      if (/(instagram\.com|instagram\b)/i.test(lowered)) incrementMap(socialPlatformMap, 'Instagram');
      if (/(facebook\.com|facebook\b)/i.test(lowered)) incrementMap(socialPlatformMap, 'Facebook');
      if (/(twitter\.com|x\.com|\bx\b)/i.test(lowered)) incrementMap(socialPlatformMap, 'X / Twitter');
      if (/(youtube\.com|youtu\.be|youtube\b)/i.test(lowered)) incrementMap(socialPlatformMap, 'YouTube');
      if (/(tiktok\.com|tiktok\b)/i.test(lowered)) incrementMap(socialPlatformMap, 'TikTok');
      if (/(linkedin\.com|linkedin\b)/i.test(lowered)) incrementMap(socialPlatformMap, 'LinkedIn');
    }

    const socialMentions = [...socialPlatformMap.values()].reduce((sum, value) => sum + value, 0);

    return res.status(200).json({
      totals: {
        films: films.length,
        comments: commentCount,
        ratings: ratingCount,
      },
      filmsByCountry: mapToTopArray(countryMap, 12),
      mostUsedAiTools: mapToTopArray(aiToolsMap, 12),
      mostUsedMusicCredits: mapToTopArray(musicMap, 12),
      socialShares: {
        profilesWithSocialLinks: socialProfilesWithLinks,
        detectedMentions: socialMentions,
        byPlatform: mapToTopArray(socialPlatformMap, 10),
      },
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.get('/moderation/films', async (req, res) => {
  try {
    const includeDeleted = toBoolean(req.query.include_deleted);
    const limit = toLimit(req.query.limit);
    const films = await Film.findAll({
      paranoid: !includeDeleted,
      order: [['updated_at', 'DESC'], ['id', 'DESC']],
      limit,
      attributes: [
        'id',
        'title',
        'selection_status',
        'director_first_name',
        'director_last_name',
        'user_id',
        'created_at',
        'updated_at',
        'deleted_at',
      ],
    });
    return res.status(200).json(films);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.delete('/moderation/films/:id', validateRequest({ params: idParams }), async (req, res) => {
  try {
    const film = await Film.findByPk(req.params.id, { paranoid: false });
    if (!film) {
      return res.status(404).json({ error: 'NOT_FOUND', message: 'Film not found' });
    }
    if (film.deleted_at) {
      return res.status(409).json({ error: 'ALREADY_DELETED', message: 'Film already deleted' });
    }

    await film.destroy();
    return res.status(200).json({ ok: true, id: film.id, deleted_at: new Date().toISOString() });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.post(
  '/moderation/films/:id/restore',
  validateRequest({ params: idParams }),
  async (req, res) => {
    try {
      const film = await Film.findByPk(req.params.id, { paranoid: false });
      if (!film) {
        return res.status(404).json({ error: 'NOT_FOUND', message: 'Film not found' });
      }
      if (!film.deleted_at) {
        return res.status(409).json({ error: 'NOT_DELETED', message: 'Film is not deleted' });
      }

      await film.restore();
      return res.status(200).json({ ok: true, id: film.id });
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }
);

router.get('/moderation/comments', async (req, res) => {
  try {
    const includeDeleted = toBoolean(req.query.include_deleted);
    const limit = toLimit(req.query.limit);
    const comments = await Comments.findAll({
      paranoid: !includeDeleted,
      order: [['updated_at', 'DESC'], ['id', 'DESC']],
      limit,
      include: [
        {
          model: Film,
          as: 'film',
          attributes: ['id', 'title'],
          required: false,
          paranoid: false,
        },
      ],
    });
    return res.status(200).json(comments);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.delete(
  '/moderation/comments/:id',
  validateRequest({ params: idParams }),
  async (req, res) => {
    try {
      const comment = await Comments.findByPk(req.params.id, { paranoid: false });
      if (!comment) {
        return res.status(404).json({ error: 'NOT_FOUND', message: 'Comment not found' });
      }
      if (comment.deleted_at) {
        return res.status(409).json({ error: 'ALREADY_DELETED', message: 'Comment already deleted' });
      }

      await comment.destroy();
      return res.status(200).json({ ok: true, id: comment.id, deleted_at: new Date().toISOString() });
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }
);

router.post(
  '/moderation/comments/:id/restore',
  validateRequest({ params: idParams }),
  async (req, res) => {
    try {
      const comment = await Comments.findByPk(req.params.id, { paranoid: false });
      if (!comment) {
        return res.status(404).json({ error: 'NOT_FOUND', message: 'Comment not found' });
      }
      if (!comment.deleted_at) {
        return res.status(409).json({ error: 'NOT_DELETED', message: 'Comment is not deleted' });
      }

      await comment.restore();
      return res.status(200).json({ ok: true, id: comment.id });
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }
);

router.get('/moderation/ratings', async (req, res) => {
  try {
    const includeDeleted = toBoolean(req.query.include_deleted);
    const limit = toLimit(req.query.limit);
    const ratings = await FilmRating.findAll({
      paranoid: !includeDeleted,
      order: [['updated_at', 'DESC'], ['id', 'DESC']],
      limit,
      include: [
        {
          model: Film,
          as: 'film',
          attributes: ['id', 'title'],
          required: false,
          paranoid: false,
        },
      ],
    });
    return res.status(200).json(ratings);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.delete('/moderation/ratings/:id', validateRequest({ params: idParams }), async (req, res) => {
  try {
    const rating = await FilmRating.findByPk(req.params.id, { paranoid: false });
    if (!rating) {
      return res.status(404).json({ error: 'NOT_FOUND', message: 'Rating not found' });
    }
    if (rating.deleted_at) {
      return res.status(409).json({ error: 'ALREADY_DELETED', message: 'Rating already deleted' });
    }

    await rating.destroy();
    return res.status(200).json({ ok: true, id: rating.id, deleted_at: new Date().toISOString() });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.post(
  '/moderation/ratings/:id/restore',
  validateRequest({ params: idParams }),
  async (req, res) => {
    try {
      const rating = await FilmRating.findByPk(req.params.id, { paranoid: false });
      if (!rating) {
        return res.status(404).json({ error: 'NOT_FOUND', message: 'Rating not found' });
      }
      if (!rating.deleted_at) {
        return res.status(409).json({ error: 'NOT_DELETED', message: 'Rating is not deleted' });
      }

      await rating.restore();
      return res.status(200).json({ ok: true, id: rating.id });
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }
);

router.get('/modification-requests', async (req, res) => {
  try {
    const statusRaw = String(req.query.status || '').trim().toUpperCase();
    const limit = toLimit(req.query.limit);
    const where = {};
    if (statusRaw) {
      if (!['PENDING', 'APPROVED', 'REJECTED'].includes(statusRaw)) {
        return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'status invalid' });
      }
      where.status = statusRaw;
    }

    const requests = await ModificationRequest.findAll({
      where,
      order: [['created_at', 'DESC'], ['id', 'DESC']],
      limit,
      raw: true,
    });

    const filmIds = [...new Set(requests.map((item) => Number(item.entity_id)).filter(Boolean))];
    const requesterIds = [
      ...new Set(requests.map((item) => Number(item.requester_user_id)).filter(Boolean)),
    ];

    const [films, requesters] = await Promise.all([
      Film.findAll({
        where: { id: filmIds },
        paranoid: false,
        attributes: ['id', 'title', 'director_first_name', 'director_last_name', 'user_id'],
        raw: true,
      }),
      User.findAll({
        where: { id: requesterIds },
        attributes: ['id', 'email', 'role'],
        raw: true,
      }),
    ]);

    const filmMap = new Map(films.map((film) => [film.id, film]));
    const requesterMap = new Map(requesters.map((user) => [user.id, user]));

    const payload = requests.map((item) => ({
      ...item,
      requested_payload: parsePayload(item.requested_payload),
      film: filmMap.get(item.entity_id) || null,
      requester: requesterMap.get(item.requester_user_id) || null,
    }));

    return res.status(200).json(payload);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.patch(
  '/modification-requests/:id/review',
  validateRequest({ params: idParams, body: reviewBodySchema }),
  async (req, res) => {
    try {
      const request = await ModificationRequest.findByPk(req.params.id);
      if (!request) {
        return res.status(404).json({ error: 'NOT_FOUND', message: 'Modification request not found' });
      }
      if (request.status !== 'PENDING') {
        return res.status(409).json({ error: 'ALREADY_REVIEWED', message: 'Request already reviewed' });
      }

      const decision = String(req.body.decision || '').toUpperCase();
      const reason = String(req.body.reason || '').trim();
      const reviewerId = req.adminUser.id;

      if (decision === 'REJECT' && !reason) {
        return res.status(400).json({
          error: 'VALIDATION_ERROR',
          message: 'reason is required when rejecting a request',
        });
      }

      const entityType = String(request.entity_type || '').toUpperCase();
      if (entityType !== 'FILM') {
        return res.status(400).json({ error: 'UNSUPPORTED_ENTITY', message: 'Unsupported entity type' });
      }

      const payload = parsePayload(request.requested_payload);
      const collaborators = Array.isArray(payload.collaborators) ? payload.collaborators : undefined;
      const updates = { ...payload };
      delete updates.collaborators;

      const film = await Film.findByPk(request.entity_id, { paranoid: false });
      if (!film) {
        return res.status(404).json({ error: 'NOT_FOUND', message: 'Target film not found' });
      }

      await sequelize.transaction(async (transaction) => {
        if (decision === 'APPROVE') {
          await film.update(
            {
              ...updates,
              updated_at: new Date(),
            },
            { transaction }
          );

          if (collaborators !== undefined) {
            const qi = sequelize.getQueryInterface();
            const collaboratorTable = await qi.describeTable('collaborators');
            const hasMobilePhone = Boolean(collaboratorTable?.mobilephone);

            await Collaborator.destroy({
              where: { film_id: film.id },
              transaction,
            });

            const rows = collaborators
              .map((item) => {
                const fullname = String(item?.fullname || '').trim();
                const email = String(item?.email || '').trim();
                if (!fullname || !email) return null;

                const row = {
                  film_id: film.id,
                  civility: String(item?.civility || '').trim() || null,
                  fullname,
                  profession: String(item?.profession || '').trim() || null,
                  email,
                };

                if (hasMobilePhone) {
                  row.mobilephone = String(item?.mobilephone || '').trim() || '';
                }
                return row;
              })
              .filter(Boolean);

            if (rows.length) {
              await Collaborator.bulkCreate(rows, { transaction });
            }
          }
        }

        await request.update(
          {
            status: decision === 'APPROVE' ? 'APPROVED' : 'REJECTED',
            rejection_reason: decision === 'APPROVE' ? null : reason,
            reviewed_by_user_id: reviewerId,
            reviewed_at: new Date(),
          },
          { transaction }
        );
      });

      const isApproved = decision === 'APPROVE';
      await Notification.create({
        user_id: request.requester_user_id,
        type: isApproved ? 'INFO' : 'WARNING',
        title: isApproved
          ? 'Demande de modification approuvee'
          : 'Demande de modification refusee',
        content: isApproved
          ? `Votre demande de modification pour le film ID ${request.entity_id} a ete validee.`
          : `Votre demande de modification pour le film ID ${request.entity_id} a ete refusee. Raison: ${reason}`,
        read_at: null,
      });

      return res.status(200).json({
        ok: true,
        id: request.id,
        status: decision === 'APPROVE' ? 'APPROVED' : 'REJECTED',
      });
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }
);

export default router;
