import express from 'express';
import { Partner } from '../models/index.js';
import validateRequest from '../middleware/validate.js';
import { z, idParam, safeText, safeUrl, idParamOptional } from '../validation/common.js';

const router = express.Router();

const partnerIdParams = z.object({ id: idParam }).strict();
const partnerCreateSchema = z
  .object({
    name: safeText(120),
    logo_url: safeUrl,
    website_url: safeUrl,
    prices_id: idParamOptional,
  })
  .strict();
const partnerUpdateSchema = z
  .object({
    name: safeText(120).optional(),
    logo_url: safeUrl.optional(),
    website_url: safeUrl.optional(),
    prices_id: idParamOptional,
  })
  .strict();

// GET /api/partners  -> liste des partenaires
router.get('/', async (req, res) => {
  try {
    const partners = await Partner.findAll({ order: [['created_at', 'DESC']] });
    res.json(partners);
  } catch (err) {
    res.status(500).json({ error: 'SERVER_ERROR', details: err.message });
  }
});

// GET /api/partners/:id -> un partenaire
router.get('/:id', validateRequest({ params: partnerIdParams }), async (req, res) => {
  try {
    const partner = await Partner.findByPk(req.params.id);
    if (!partner) return res.status(404).json({ error: 'NOT_FOUND' });
    res.json(partner);
  } catch (err) {
    res.status(500).json({ error: 'SERVER_ERROR', details: err.message });
  }
});

// POST /api/partners -> créer un partenaire
router.post('/', validateRequest({ body: partnerCreateSchema }), async (req, res) => {
  try {
    const { name, logo_url, website_url, prices_id = null } = req.body;

    const partner = await Partner.create({ name, logo_url, website_url, prices_id });
    res.status(201).json(partner);
  } catch (err) {
    res.status(500).json({ error: 'SERVER_ERROR', details: err.message });
  }
});

// PUT /api/partners/:id -> modifier
router.put('/:id', validateRequest({ params: partnerIdParams, body: partnerUpdateSchema }), async (req, res) => {
  try {
    const partner = await Partner.findByPk(req.params.id);
    if (!partner) return res.status(404).json({ error: 'NOT_FOUND' });

    const { name, logo_url, website_url, prices_id } = req.body;

    await partner.update({
      ...(name !== undefined ? { name } : {}),
      ...(logo_url !== undefined ? { logo_url } : {}),
      ...(website_url !== undefined ? { website_url } : {}),
      ...(prices_id !== undefined ? { prices_id } : {}),
    });

    res.json(partner);
  } catch (err) {
    res.status(500).json({ error: 'SERVER_ERROR', details: err.message });
  }
});

// DELETE /api/partners/:id -> supprimer
router.delete('/:id', validateRequest({ params: partnerIdParams }), async (req, res) => {
  try {
    const partner = await Partner.findByPk(req.params.id);
    if (!partner) return res.status(404).json({ error: 'NOT_FOUND' });

    await partner.destroy();
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: 'SERVER_ERROR', details: err.message });
  }
});

export default router;
