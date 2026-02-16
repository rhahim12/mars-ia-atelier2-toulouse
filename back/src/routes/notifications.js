import express from 'express';
import { Notification } from '../models/index.js';
import validateRequest from '../middleware/validate.js';
import { z, idParam, safeText, safeLongText } from '../validation/common.js';

const router = express.Router();

const querySchema = z.object({ user_id: idParam }).strict();
const notifTypeSchema = z.preprocess(
  (value) => (typeof value === 'string' ? value.trim().toUpperCase() : value),
  z.enum(['INFO', 'WARNING', 'ERROR'])
);
const notificationBodySchema = z
  .object({
    user_id: idParam,
    type: notifTypeSchema,
    title: safeText(120),
    content: safeLongText(2000),
  })
  .strict();
const notificationIdParams = z.object({ id: idParam }).strict();

// GET /api/notifications?user_id=1 -> notifications d'un user
router.get('/', validateRequest({ query: querySchema }), async (req, res) => {
  try {
    const { user_id } = req.query;

    const notifications = await Notification.findAll({
      where: { user_id },
      order: [['created_at', 'DESC']],
    });

    res.json(notifications);
  } catch (err) {
    res.status(500).json({ error: 'SERVER_ERROR', details: err.message });
  }
});

// POST /api/notifications -> créer une notif
router.post('/', validateRequest({ body: notificationBodySchema }), async (req, res) => {
  try {
    const { user_id, type, title, content } = req.body;

    const notif = await Notification.create({
      user_id,
      type,
      title,
      content,
      // created_at auto si migration / timestamps
      read_at: null,
    });

    res.status(201).json(notif);
  } catch (err) {
    res.status(500).json({ error: 'SERVER_ERROR', details: err.message });
  }
});

// PATCH /api/notifications/:id/read -> marquer comme lu
router.patch('/:id/read', validateRequest({ params: notificationIdParams }), async (req, res) => {
  try {
    const notif = await Notification.findByPk(req.params.id);
    if (!notif) return res.status(404).json({ error: 'NOT_FOUND' });

    await notif.update({ read_at: new Date() });
    res.json(notif);
  } catch (err) {
    res.status(500).json({ error: 'SERVER_ERROR', details: err.message });
  }
});

export default router;
