import express from 'express'
import { Collaborator } from '../models/index.js'
import validateRequest from '../middleware/validate.js'
import {
  z,
  idParam,
  safeText,
  safeTextOptional,
  safeEmail,
  safePhoneOptional,
} from '../validation/common.js'

const router = express.Router()

/* -------------------------------------------------------------------------- */
/*                                   SCHEMAS                                  */
/* -------------------------------------------------------------------------- */

const collaboratorIdParams = z.object({
  id: idParam,
}).strict()

const collaboratorCreateSchema = z
  .object({
    civility: safeTextOptional(20),
    fullname: safeText(120),
    profession: safeTextOptional(120),
    email: safeEmail,
    phone: safePhoneOptional,
  })
  .strict()

const collaboratorUpdateSchema = z
  .object({
    civility: safeTextOptional(20),
    fullname: safeTextOptional(120),
    profession: safeTextOptional(120),
    email: safeEmail.optional(),
    phone: safePhoneOptional,
  })
  .strict()

/* -------------------------------------------------------------------------- */
/*                                   ROUTES                                   */
/* -------------------------------------------------------------------------- */

// GET all collaborators (with pagination)
router.get('/', async (req, res) => {
  try {
    const limit = Math.min(Number(req.query.limit) || 20, 100)
    const offset = Number(req.query.offset) || 0

    const { rows, count } = await Collaborator.findAndCountAll({
      limit,
      offset,
      order: [['createdAt', 'DESC']],
    })

    res.status(200).json({
      data: rows,
      meta: {
        total: count,
        limit,
        offset,
      },
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// GET one collaborator by ID
router.get(
  '/:id',
  validateRequest({ params: collaboratorIdParams }),
  async (req, res) => {
    try {
      const collaborator = await Collaborator.findByPk(req.params.id)

      if (!collaborator) {
        return res.status(404).json({ message: 'Collaborator not found' })
      }

      res.status(200).json(collaborator)
    } catch (error) {
      res.status(500).json({ error: error.message })
    }
  }
)

// POST create a collaborator
router.post(
  '/',
  validateRequest({ body: collaboratorCreateSchema }),
  async (req, res) => {
    try {
      const { email } = req.body

      const existing = await Collaborator.findOne({ where: { email } })
      if (existing) {
        return res.status(409).json({ error: 'Email already in use' })
      }

      const collaborator = await Collaborator.create(req.body)

      res.status(201).json(collaborator)
    } catch (error) {
      res.status(400).json({ error: error.message })
    }
  }
)

// PATCH update a collaborator
router.patch(
  '/:id',
  validateRequest({
    params: collaboratorIdParams,
    body: collaboratorUpdateSchema,
  }),
  async (req, res) => {
    try {
      const collaborator = await Collaborator.findByPk(req.params.id)

      if (!collaborator) {
        return res.status(404).json({ message: 'Collaborator not found' })
      }

      // email uniqueness check (if updated)
      if (req.body.email && req.body.email !== collaborator.email) {
        const existing = await Collaborator.findOne({
          where: { email: req.body.email },
        })

        if (existing) {
          return res.status(409).json({ error: 'Email already in use' })
        }
      }

      await collaborator.update(req.body)
      res.status(200).json(collaborator)
    } catch (error) {
      res.status(400).json({ error: error.message })
    }
  }
)

// DELETE a collaborator
router.delete(
  '/:id',
  validateRequest({ params: collaboratorIdParams }),
  async (req, res) => {
    try {
      const collaborator = await Collaborator.findByPk(req.params.id)

      if (!collaborator) {
        return res.status(404).json({ message: 'Collaborator not found' })
      }

      await collaborator.destroy()
      res.status(204).send()
    } catch (error) {
      res.status(500).json({ error: error.message })
    }
  }
)

export default router
