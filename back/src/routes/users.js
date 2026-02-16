import express from 'express';
import { User } from '../models/index.js';
import authMiddleware from '../middleware/auth.js';
import validateRequest from '../middleware/validate.js';
import { z, safeEmail, safeText, idParam } from '../validation/common.js';

const router = express.Router();

const roleSchema = z.enum(['admin', 'director', 'comite', 'jury']);
const userIdParams = z.object({ id: idParam }).strict();
const createUserSchema = z
  .object({
    email: safeEmail,
    password: safeText(128),
    role: roleSchema,
  })
  .strict();
const updateEmailSchema = z
  .object({
    email: safeEmail,
  })
  .strict();

// GET all users
router.get('/', async function (req, res, next) {
  try {
    const users = await User.findAll();
    res.json(users);
  } catch (error) {
    next(error);
  }
});

// POST create a new user.
router.post('/', validateRequest({ body: createUserSchema }), async function (req, res, next) {
  try {

    const { email, password, role } = req.body;
    const newUser = await User.create({ email, password, role });
    res.status(201).json(newUser);
  } catch (error) {

    res.status(409).json({ error: error.message });
  }
});

// GET user by ID
router.get('/:id', validateRequest({ params: userIdParams }), async function (req, res, next) {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: ['id', 'email', 'role', 'created_at', 'updated_at'],
    });
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (error) {
    next(error);
  }
});

// PATCH update user email
router.patch(
  '/:id',
  authMiddleware,
  validateRequest({ params: userIdParams, body: updateEmailSchema }),
  async function (req, res, next) {
  try {
    const authId = Number(req.user?.id);
    const userId = Number(req.params.id);
    if (!Number.isFinite(authId) || authId <= 0) {
      return res.status(401).json({ error: 'UNAUTHORIZED', message: 'user_id required' });
    }

    if (authId !== userId) {
      const authUser = await User.findByPk(authId);
      if (!authUser || authUser.role !== 'admin') {
        return res.status(403).json({ error: 'FORBIDDEN', message: 'not owner' });
      }
    }

    const { email } = req.body;

    const existing = await User.findOne({ where: { email } });
    if (existing && existing.id !== userId) {
      return res.status(409).json({ error: 'CONFLICT', message: 'email already in use' });
    }

    const user = await User.findByPk(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    await user.update({ email });
    res.json({ id: user.id, email: user.email, role: user.role });
  } catch (error) {
    next(error);
  }
});

export default router;
