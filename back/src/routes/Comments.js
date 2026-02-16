import express from 'express';
import { Comments } from '../models/index.js';
import validateRequest from '../middleware/validate.js';
import { z, idParam, safeLongText, safeLongTextOptional } from '../validation/common.js';

const router = express.Router();

const commentIdParams = z.object({ id: idParam }).strict();
const commentCreateSchema = z
  .object({
    film_id: idParam,
    jury_user_id: idParam,
    content: safeLongText(2000),
  })
  .strict();
const commentUpdateSchema = z
  .object({
    content: safeLongTextOptional(2000),
  })
  .strict();

// GET all comments
router.get('/', async (req, res) => {
  try {
    const comments = await Comments.findAll();
    res.status(200).json(comments);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST create a comment
router.post('/', validateRequest({ body: commentCreateSchema }), async (req, res) => {
  try {
    const comment = await Comments.create(req.body);
    res.status(201).json(comment);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// PUT update a comment
router.put('/:id', validateRequest({ params: commentIdParams, body: commentUpdateSchema }), async (req, res) => {
  try {
    const comment = await Comments.findByPk(req.params.id);

    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    await comment.update(req.body);
    res.status(200).json(comment);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// DELETE a comment
router.delete('/:id', validateRequest({ params: commentIdParams }), async (req, res) => {
  try {
    const comment = await Comments.findByPk(req.params.id);

    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    await comment.destroy();
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
