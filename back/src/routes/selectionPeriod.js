import { Router } from 'express';
import * as SelectionPeriodController from '../controllers/SelectionPeriodController.js';
import validateRequest from '../middleware/validate.js';
import { z, idParam, dateString, dateStringOptional, booleanLikeOptional } from '../validation/common.js';

const router = Router();

const periodIdParams = z.object({ id: idParam }).strict();
const createPeriodSchema = z
  .object({
    startDate: dateString,
    endDate: dateString,
  })
  .strict();
const updatePeriodSchema = z
  .object({
    startDate: dateStringOptional,
    endDate: dateStringOptional,
    isLocked: booleanLikeOptional,
  })
  .strict();

/**
 * Routes admin pour la gestion de la période de sélection
 * TODO: Ajouter le middleware isAdmin pour protéger ces routes
 */

// GET /admin/selection-period - Récupérer la période active
router.get('/', SelectionPeriodController.getCurrent);

// POST /admin/selection-period - Créer une nouvelle période
router.post('/', validateRequest({ body: createPeriodSchema }), SelectionPeriodController.create);

// PATCH /admin/selection-period/:id - Modifier une période
router.patch(
  '/:id',
  validateRequest({ params: periodIdParams, body: updatePeriodSchema }),
  SelectionPeriodController.update
);

// PATCH /admin/selection-period/:id/lock - Verrouiller la période
router.patch('/:id/lock', validateRequest({ params: periodIdParams }), SelectionPeriodController.lock);

// PATCH /admin/selection-period/:id/unlock - Déverrouiller la période
router.patch('/:id/unlock', validateRequest({ params: periodIdParams }), SelectionPeriodController.unlock);

export default router;
