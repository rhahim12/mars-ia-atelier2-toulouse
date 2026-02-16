import express from 'express';
import authMiddleware from '../middleware/auth.js';
import {
  assignFilmsAuto,
  assignFilmsManual,
  listAssignments,
  resetAssignments,
} from '../controllers/ComiteAssignmentController.js';
import validateRequest from '../middleware/validate.js';
import {
  z,
  idParam,
  idParamOptional,
  intArray,
  booleanLikeOptional,
} from '../validation/common.js';

const router = express.Router();

const assignAutoSchema = z
  .object({
    allow_multiple: booleanLikeOptional,
    shuffle: booleanLikeOptional,
    comite_member_ids: intArray,
    film_ids: intArray,
  })
  .strict();

const assignManualSchema = z
  .object({
    comite_member_id: idParam,
    allow_multiple: booleanLikeOptional,
    film_ids: intArray,
    film_id: idParamOptional,
  })
  .strict()
  .refine((value) => value.film_ids.length || value.film_id, {
    message: 'film_ids required',
    path: ['film_ids'],
  });

const listAssignmentsQuery = z
  .object({
    comite_member_id: idParamOptional,
    film_id: idParamOptional,
  })
  .strict();

const resetSchema = z
  .object({
    comite_member_id: idParamOptional,
    film_id: idParamOptional,
  })
  .strict();

router.post('/auto', authMiddleware, validateRequest({ body: assignAutoSchema }), assignFilmsAuto);
router.post('/manual', authMiddleware, validateRequest({ body: assignManualSchema }), assignFilmsManual);
router.get('/', authMiddleware, validateRequest({ query: listAssignmentsQuery }), listAssignments);
router.post(
  '/reset',
  authMiddleware,
  validateRequest({ body: resetSchema, query: resetSchema }),
  resetAssignments
);

export default router;
