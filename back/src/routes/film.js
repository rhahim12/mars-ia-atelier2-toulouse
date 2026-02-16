
import express from 'express';
import db from '../models/index.js';
import authMiddleware from '../middleware/auth.js';
import uploadMiddleware from '../middleware/upload.js';
import multer from 'multer';
import path from 'path';
import validateRequest from '../middleware/validate.js';
import { deleteUploadedYouTubeVideo } from '../services/youtubeSubmissionService.js';
import {
  z,
  safeText,
  safeTextOptional,
  safeLongTextOptional,
  safeEmail,
  safeUrlOptional,
  safePhoneOptional,
  booleanLikeOptional,
  idParam,
  stringArray,
  jsonArray,
} from '../validation/common.js';
const {
  Film,
  User,
  Collaborator,
  FilmAssignment,
  ComiteListItem,
  Comments,
  Annotation,
  FilmRating,
  Playlist,
  Prices,
  ModificationRequest,
  Notification,
} = db;
import { Op } from 'sequelize';




const router = express.Router();

// -----------------------
// Configuration multer
// -----------------------
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/films'); // dossier où les fichiers seront stockés
  },
  filename: function (req, file, cb) {
    // Génère un nom unique : timestamp + nom original
    const uniqueSuffix = Date.now() + '-' + file.originalname;
    cb(null, uniqueSuffix);
  },
});

// Filtrer pour accepter uniquement les fichiers vidéo
const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  if (ext === '.mp4' || ext === '.mov' || ext === '.avi' || ext === '.mkv') {
    cb(null, true);
  } else {
    cb(new Error('Seules les vidéos sont autorisées'), false);
  }
};

const upload = multer({ storage, fileFilter });

const toBoolean = (value) => {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return value === 1;
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    return ['true', '1', 'yes', 'on'].includes(normalized);
  }
  return false;
};

const normalizeStatus = (value) =>
  String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();

const SELECTED_STATUSES = new Set(['selected', 'selectionne', 'selectionnee']);

const isSelectedFilm = (film) =>
  SELECTED_STATUSES.has(normalizeStatus(film?.selection_status ?? film?.status));

const toPositiveInt = (value) => {
  const parsed = Number.parseInt(String(value ?? '').trim(), 10);
  if (!Number.isFinite(parsed) || parsed <= 0) return null;
  return parsed;
};

const filmIdParams = z.object({ id: idParam }).strict();
const filmUserParams = z.object({ id: idParam }).strict();

const filmCreateSchema = z
  .object({
    title: safeText(200),
    year: z.coerce.number().int().min(1900).max(2100),
    duration_seconds: z.coerce.number().int().min(1).max(36000),
  })
  .strict();

const filmPatchSchema = z
  .object({
    title: safeTextOptional(200),
    title_en: safeTextOptional(200),
    synopsis: safeLongTextOptional(3000),
    synopsis_en: safeLongTextOptional(3000),
    year: z.coerce.number().int().min(1900).max(2100).optional(),
    duration_seconds: z.coerce.number().int().min(1).max(36000).optional(),
    country: safeTextOptional(80),
    language: safeTextOptional(80),
    original_language: safeTextOptional(80),
    video_url: safeUrlOptional,
    music_credits: safeLongTextOptional(2000),
    director_first_name: safeTextOptional(80),
    director_last_name: safeTextOptional(80),
    director_email: safeEmail.optional(),
    director_phone: safePhoneOptional,
    director_social_links: safeLongTextOptional(1000),
    ai_classification: safeTextOptional(80),
    ai_stack: safeLongTextOptional(1500),
    ai_methodology: safeLongTextOptional(2000),
    subtitles_source: safeTextOptional(40),
    subtitles_mediawen_ref: safeTextOptional(300),
    rights_confirmed: booleanLikeOptional,
    promo_consent: booleanLikeOptional,
    rules_acceptation: booleanLikeOptional,
    ai_tools: stringArray(safeText(80)).optional(),
    collaborators: jsonArray(
      z
        .object({
          civility: safeTextOptional(20),
          fullname: safeTextOptional(120),
          profession: safeTextOptional(120),
          email: safeEmail.optional(),
          mobilephone: safePhoneOptional,
        })
        .strict()
    ).optional(),
  })
  .strict();

// -----------------------
// Routes CRUD
// -----------------------

// GET all films
router.get('/', async (req, res) => {
  try {
    const films = await Film.findAll();
    res.status(200).json(films);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/selected/random', async (req, res) => {
  try {
    const films = await Film.findAll({
      order: [['updated_at', 'DESC'], ['id', 'DESC']],
    });
    const selectedFilms = films.filter(isSelectedFilm);

    if (!selectedFilms.length) {
      return res.status(404).json({ message: 'No selected films found' });
    }

    const randomIndex = Math.floor(Math.random() * selectedFilms.length);
    const randomFilm = selectedFilms[randomIndex];
    return res.status(200).json(randomFilm);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.get('/selected', async (req, res) => {
  try {
    const page = toPositiveInt(req.query.page);
    const perPage = toPositiveInt(req.query.per_page ?? req.query.perPage);

    const films = await Film.findAll({
      order: [['updated_at', 'DESC'], ['id', 'DESC']],
    });
    const selectedFilms = films.filter(isSelectedFilm);

    if (!perPage) {
      return res.status(200).json(selectedFilms);
    }

    const safePage = page ?? 1;
    const total = selectedFilms.length;
    const totalPages = total > 0 ? Math.ceil(total / perPage) : 0;
    const offset = (safePage - 1) * perPage;
    const items = selectedFilms.slice(offset, offset + perPage);

    return res.status(200).json({
      items,
      total,
      page: safePage,
      per_page: perPage,
      total_pages: totalPages,
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.get('/user/:id', validateRequest({ params: filmUserParams }), async (req, res) => {
  try {
    const film = await Film.findAll(
      {
        where: { user_id: req.params.id }
      });
    if (!film) return res.status(404).json({ message: 'Film not found' });
    res.status(200).json(film);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/title/:title', async (req, res) => {
  const params = req.params
  try {
    const film = await Film.findAll({
      where: {
        title: params.title
      }
    })

    if (!film) {
      return res.status(404).json({ message: 'il faut tester' });
    }

    res.status(200).json(film);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// GET film by ID
router.get('/:id', validateRequest({ params: filmIdParams }), async (req, res) => {
  try {
    const film = await Film.findByPk(req.params.id);
    if (!film) return res.status(404).json({ message: 'Film not found' });

    let collaborators = [];
    try {
      const qi = db.sequelize.getQueryInterface();
      const collaboratorTable = await qi.describeTable('collaborators');
      const collaboratorAttributes = ['id', 'film_id', 'civility', 'fullname', 'profession', 'email'];
      if (collaboratorTable?.mobilephone) {
        collaboratorAttributes.push('mobilephone');
      }

      collaborators = await Collaborator.findAll({
        where: { film_id: req.params.id },
        attributes: collaboratorAttributes,
        order: [['id', 'ASC']],
      });
    } catch {
      collaborators = [];
    }

    res.status(200).json({
      ...film.toJSON(),
      collaborators,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/film/:title', async (req, res) => {
  const params = req.params
  try {
    const film = await Film.findAll({
      where: {
        ai_tool_name: params.title
      }
    })

    if (!film) {
      return res.status(404).json({ message: 'il faut tester' });
    }

    res.status(200).json(film);
  } catch (error) {
    // res.status(500).json({ error: error.message });
  }
});



router.get('/filtre/:d', async (req, res) => {
  const params = req.params.d;

  try {
    const film = await Film.findAll({
      where: {
        title: {
          [Op.like]: `%${params}%`
        }
      }
    });


    if (!film) {
      return res.status(404).json({ message: 'il faut tester' });
    }


    return res.json({
      film
    });

  } catch (error) {
    console.log(error)
    res.status(500).json({ error: error.message });
  }
});


// POST create a film + upload vidéo
router.post('/', upload.single('video'), validateRequest({ body: filmCreateSchema }), async (req, res) => {
  try {
    const { title, year, duration_seconds } = req.body;

    // Ajouter le chemin du fichier uploadé
    const video_url = req.file ? req.file.path : null;

    const film = await Film.create({ title, year, duration_seconds, video_url });

    res.status(201).json(film);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// PUT update film
router.patch(
  '/:id',
  authMiddleware,
  uploadMiddleware,
  validateRequest({ params: filmIdParams, body: filmPatchSchema }),
  async (req, res) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: 'UNAUTHORIZED', message: 'user_id required' });
      }

      const film = await Film.findByPk(req.params.id);
      if (!film) return res.status(404).json({ message: 'Film not found' });

      const user = await User.findByPk(userId);
      const isAdmin = user?.role === 'admin';
      if (!isAdmin && film.user_id !== userId) {
        return res.status(403).json({ error: 'FORBIDDEN', message: 'not owner' });
      }

    const updates = { ...req.body };
    const collaborators = Array.isArray(updates.collaborators) ? updates.collaborators : undefined;
    const aiTools = Array.isArray(updates.ai_tools) ? updates.ai_tools : undefined;
    delete updates.collaborators;
    delete updates.ai_tools;

    if (aiTools) {
      const normalizedTools = aiTools
        .map((tool) => String(tool || '').trim())
        .filter(Boolean);
      updates.ai_tool_name = normalizedTools.length ? normalizedTools.join(', ') : null;
    }

      if (updates.rights_confirmed !== undefined) {
        updates.rights_confirmed = toBoolean(updates.rights_confirmed);
      }
      if (updates.promo_consent !== undefined) {
        updates.promo_consent = toBoolean(updates.promo_consent);
      }
      if (updates.rules_acceptation !== undefined) {
        updates.rules_acceptation = toBoolean(updates.rules_acceptation);
      }

      if (req.files?.poster?.[0]) {
        updates.poster_url = `/uploads/${req.files.poster[0].filename}`;
      }
      if (req.files?.video?.[0]) {
        updates.video_file_url = `/uploads/${req.files.video[0].filename}`;
      }
      if (req.files?.subtitles?.[0]) {
        updates.subtitles = `/uploads/${req.files.subtitles[0].filename}`;
      }

      updates.updated_at = new Date();

      if (!isAdmin) {
        const requestPayload = {
          ...updates,
          ...(collaborators !== undefined ? { collaborators } : {}),
        };

        const wherePending = {
          entity_type: 'FILM',
          entity_id: film.id,
          requester_user_id: userId,
          status: 'PENDING',
        };

        let pendingRequest = await ModificationRequest.findOne({
          where: wherePending,
          order: [['created_at', 'DESC']],
        });

        if (pendingRequest) {
          await pendingRequest.update({
            requested_payload: JSON.stringify(requestPayload),
          });
        } else {
          pendingRequest = await ModificationRequest.create({
            entity_type: 'FILM',
            entity_id: film.id,
            requester_user_id: userId,
            status: 'PENDING',
            requested_payload: JSON.stringify(requestPayload),
          });
        }

        const admins = await User.findAll({
          where: { role: 'admin' },
          attributes: ['id'],
        });

        const directorLabel = [film.director_first_name, film.director_last_name]
          .map((item) => String(item || '').trim())
          .filter(Boolean)
          .join(' ')
          .trim();

        const title = 'Nouvelle demande de modification';
        const content = `Le realisateur ${directorLabel || `#${userId}`} demande une modification pour le film "${film.title || 'Sans titre'}" (ID ${film.id}).`;
        if (admins.length) {
          await Notification.bulkCreate(
            admins.map((admin) => ({
              user_id: admin.id,
              type: 'WARNING',
              title,
              content,
              read_at: null,
            }))
          );
        }

        return res.status(202).json({
          pending: true,
          request_id: pendingRequest.id,
          message: 'Votre demande de modification a ete envoyee a un administrateur.',
        });
      }

    await film.update(updates);

    if (collaborators !== undefined) {
      const qi = db.sequelize.getQueryInterface();
      const collaboratorTable = await qi.describeTable('collaborators');
      const hasMobilePhone = Boolean(collaboratorTable?.mobilephone);

      await Collaborator.destroy({ where: { film_id: film.id } });

      const rows = collaborators
        .map((c) => {
          const fullname = String(c?.fullname || '').trim();
          const email = String(c?.email || '').trim();
          if (!fullname || !email) return null;

          const row = {
            film_id: film.id,
            civility: String(c?.civility || '').trim() || null,
            fullname,
            profession: String(c?.profession || '').trim() || null,
            email,
          };

          if (hasMobilePhone) {
            row.mobilephone = String(c?.mobilephone || '').trim() || '';
          }

          return row;
        })
        .filter(Boolean);

      if (rows.length) {
        await Collaborator.bulkCreate(rows);
      }
    }

    return res.status(200).json(film);
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
});

// DELETE film
router.delete('/:id', authMiddleware, validateRequest({ params: filmIdParams }), async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'UNAUTHORIZED', message: 'user_id required' });
    }

    const film = await Film.findByPk(req.params.id);
    if (!film) return res.status(404).json({ message: 'Film not found' });

    const user = await User.findByPk(userId);
    const isAdmin = user?.role === 'admin';
    if (!isAdmin && film.user_id !== userId) {
      return res.status(403).json({ error: 'FORBIDDEN', message: 'not owner' });
    }

    const youtubeDeleteResult = await deleteUploadedYouTubeVideo({
      videoUrl: film.video_url,
    });
    if (youtubeDeleteResult.deleted === false && youtubeDeleteResult.skipped !== true) {
      return res.status(502).json({
        error: 'YOUTUBE_DELETE_FAILED',
        message: "La vidéo YouTube n'a pas pu être supprimée.",
      });
    }

    const filmId = Number(film.id);
    await db.sequelize.transaction(async (transaction) => {
      // Delete linked rows first to satisfy FK constraints before removing the film.
      await FilmAssignment.destroy({ where: { film_id: filmId }, transaction });
      await ComiteListItem.destroy({ where: { film_id: filmId }, transaction });
      await Comments.destroy({ where: { film_id: filmId }, transaction });
      await Annotation.destroy({ where: { film_id: filmId }, transaction });
      await FilmRating.destroy({ where: { film_id: filmId }, transaction });
      await Prices.destroy({ where: { film_id: filmId }, transaction });
      await Playlist.destroy({ where: { film_id: filmId }, transaction });
      await Collaborator.destroy({ where: { film_id: filmId }, transaction });

      await film.destroy({ transaction });
    });

    return res.status(204).send();
  } catch (error) {
    if (Number(error?.parent?.errno) === 1451) {
      return res.status(409).json({
        error: 'FILM_DELETE_CONSTRAINT',
        message: "Impossible de supprimer le film car des données liées existent encore.",
        detail: error.message,
      });
    }
    if (error?.code && String(error.code).startsWith('YOUTUBE_')) {
      const statusCode = Number(error?.httpStatus || error?.status || error?.statusCode) || 502;
      return res.status(statusCode).json({
        error: error.code,
        message: error?.message || 'Suppression YouTube impossible.',
      });
    }
    return res.status(500).json({ error: error.message });
  }
});

export default router;
