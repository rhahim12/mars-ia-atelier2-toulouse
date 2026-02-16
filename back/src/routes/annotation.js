import express from 'express'
import { Annotation } from '../models/index.js'
import validateRequest from '../middleware/validate.js'
import { z, idParam, safeLongText, safeLongTextOptional } from '../validation/common.js'

const router = express.Router()

const annotationIdParams = z.object({ id: idParam }).strict()
const annotationCreateSchema = z
  .object({
    content: safeLongText(2000),
  })
  .strict()
const annotationUpdateSchema = z
  .object({
    content: safeLongTextOptional(2000),
  })
  .strict()

// GET all annotations
router.get('/', async (req, res) => {
  try {
    const annotations = await Annotation.findAll()
    res.status(200).json(annotations)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// POST create an annotation
router.post('/', validateRequest({ body: annotationCreateSchema }), async (req, res) => {
  try {
    const annotation = await Annotation.create(req.body)
    res.status(201).json(annotation)
  } catch (error) {
    res.status(400).json({ error: error.message })
  }
})

// PUT update an annotation
router.put('/:id', validateRequest({ params: annotationIdParams, body: annotationUpdateSchema }), async (req, res) => {
  try {
    const annotation = await Annotation.findByPk(req.params.id)

    if (!annotation) {
      return res.status(404).json({ message: 'Annotation not found' })
    }

    await annotation.update(req.body)
    res.status(200).json(annotation)
  } catch (error) {
    res.status(400).json({ error: error.message })
  }
})

// DELETE an annotation
router.delete('/:id', validateRequest({ params: annotationIdParams }), async (req, res) => {
  try {
    const annotation = await Annotation.findByPk(req.params.id)

    if (!annotation) {
      return res.status(404).json({ message: 'Annotation not found' })
    }

    await annotation.destroy()
    res.status(204).send()
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

export default router
