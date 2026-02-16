import express from 'express';
import { Prices } from '../models/index.js';
import validateRequest from '../middleware/validate.js';
import { z, idParam } from '../validation/common.js';

const router = express.Router();

const priceSchema = z
  .object({
    film_id: idParam,
    partner_id: idParam,
    price: z.enum(['low', 'normal', 'premium']),
  })
  .strict();
const priceIdParams = z.object({ id: idParam }).strict();

// GET all prices
router.get('/', async (req, res) => {
  try {
    const prices = await Prices.findAll();
    res.status(200).json(prices);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST create a price
router.post('/', validateRequest({ body: priceSchema }), async (req, res) => {
  try {
    const price = await Prices.create(req.body);
    res.status(201).json(price);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// PUT update a price
router.put('/:id', validateRequest({ params: priceIdParams, body: priceSchema }), async (req, res) => {
  try {
    const price = await Prices.findByPk(req.params.id);
    if (!price) {
      return res.status(404).json({ message: 'Price not found' });
    }

    await price.update(req.body);
    res.status(200).json(price);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// DELETE a price
router.delete('/:id', validateRequest({ params: priceIdParams }), async (req, res) => {
  try {
    const price = await Prices.findByPk(req.params.id);
    if (!price) {
      return res.status(404).json({ message: 'Price not found' });
    }

    await price.destroy();
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
