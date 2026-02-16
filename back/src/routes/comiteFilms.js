import express from 'express';
import authMiddleware from '../middleware/auth.js';
import {
  getComiteFilmReview,
  updateComiteFilmStatus,
  upsertComiteFilmReview,
} from '../controllers/ComiteFilmController.js';
import validateRequest from '../middleware/validate.js';
import { z, idParam, safeLongText, safeText } from '../validation/common.js';

const router = express.Router();

const filmIdParams = z.object({ filmId: idParam }).strict();
const statusSchema = z
  .object({
    status: safeText(40),
  })
  .strict();

const nullableLongText = z.union([safeLongText(2000), z.literal(null)]);
const reviewSchema = z
  .object({
    score: z.union([z.number().int().min(0).max(10), z.literal(null)]).optional(),
    comment: nullableLongText.optional(),
    annotation: nullableLongText.optional(),
  })
  .strict();

router.patch(
  '/:filmId/status',
  authMiddleware,
  validateRequest({ params: filmIdParams, body: statusSchema }),
  updateComiteFilmStatus
);

router.get(
  '/:filmId/review',
  authMiddleware,
  validateRequest({ params: filmIdParams }),
  getComiteFilmReview
);

router.put(
  '/:filmId/review',
  authMiddleware,
  validateRequest({ params: filmIdParams, body: reviewSchema }),
  upsertComiteFilmReview
);

export default router;
