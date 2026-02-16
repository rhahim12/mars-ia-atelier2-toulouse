import express from 'express';
import authMiddleware from '../middleware/auth.js';
import {
  assignFilmToList,
  createComiteList,
  deleteComiteList,
  listComiteLists,
  removeFilmFromList,
} from '../controllers/ComiteListController.js';
import validateRequest from '../middleware/validate.js';
import { z, idParam, safeText } from '../validation/common.js';

const router = express.Router();

const listParams = z.object({ listId: idParam }).strict();
const listFilmParams = z.object({ listId: idParam, filmId: idParam }).strict();
const createListSchema = z
  .object({
    name: safeText(80),
  })
  .strict();
const listFilmBodySchema = z
  .object({
    film_id: idParam,
  })
  .strict();

router.use(authMiddleware);

router.get('/', listComiteLists);
router.post('/', validateRequest({ body: createListSchema }), createComiteList);
router.post(
  '/:listId/films',
  validateRequest({ params: listParams, body: listFilmBodySchema }),
  assignFilmToList
);
router.delete(
  '/:listId/films/:filmId',
  validateRequest({ params: listFilmParams }),
  removeFilmFromList
);
router.delete('/:listId', validateRequest({ params: listParams }), deleteComiteList);

export default router;
