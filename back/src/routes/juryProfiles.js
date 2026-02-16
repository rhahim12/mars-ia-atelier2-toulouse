import express from 'express';
import { dashboard } from '../controllers/ComiteController.js';
import validateRequest from '../middleware/validate.js';
import { z, idParamOptional } from '../validation/common.js';

const router = express.Router();
const dashboardQuery = z.object({ user_id: idParamOptional }).strict();
router.get('/dashboard', validateRequest({ query: dashboardQuery }), dashboard);
export default router;
