import express from 'express'
import { DirectorProfil, User, sequelize } from '../models/index.js'
import authMiddleware from '../middleware/auth.js'
import uploadMiddleware from '../middleware/upload.js'
import validateRequest from '../middleware/validate.js'
import {
  z,
  safeEmail,
  safeText,
  safeTextOptional,
  safeLongText,
  safeLongTextOptional,
  dateString,
  dateStringOptional,
  idParam,
} from '../validation/common.js'

const router = express.Router()

/* -------------------------------------------------------------------------- */
/*                                   SCHEMAS                                  */
/* -------------------------------------------------------------------------- */

const directorIdParams = z.object({
  user_id: idParam,
}).strict()

const directorCreateSchema = z
  .object({
    first_name: safeText(80),
    last_name: safeText(80),
    email: safeEmail,
    password: safeText(128),
    country: safeText(80),
    phone: safeText(20),
    school: safeText(120),
    social_links: safeLongTextOptional(800),
    birth_date: dateString,
    bio: safeLongText(2000),
  })
  .strict()

const directorUpdateSchema = z
  .object({
    first_name: safeTextOptional(80),
    last_name: safeTextOptional(80),
    country: safeTextOptional(80),
    phone: safeTextOptional(20),
    school: safeTextOptional(120),
    social_links: safeLongTextOptional(800),
    birth_date: dateStringOptional,
    bio: safeLongTextOptional(2000),
  })
  .strict()

// GET all director profiles
router.get('/', async (req, res) => {
  try {
    const directors = await DirectorProfil.findAll()
    res.status(200).json(directors)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// GET one director profile by ID
router.get('/:user_id', validateRequest({ params: directorIdParams }), async (req, res) => {
    try {
      const director = await DirectorProfil.findByPk(req.params.user_id)

      if (!director) {
        return res.status(404).json({ message: 'Director profile not found' })
      }

      res.status(200).json(director)
    } catch (error) {
      res.status(500).json({ error: error.message })
    }
})

// POST create a new director profile
router.post('/', validateRequest({ body: directorCreateSchema }), async (req, res) => {
    try {
      const {
        first_name,
        last_name,
        email,
        password,
        country,
        phone,
        school,
        social_links,
        birth_date,
        bio,
      } = req.body

      const parsedBirthDate = new Date(birth_date)
      if (isNaN(parsedBirthDate)) {
        return res.status(400).json({ error: 'Invalid birth date' })
      }

      const existingUser = await User.findOne({ where: { email } })
      if (existingUser) {
      return res.status(409).json({
        error: 'email already registered',
      })
      }

      const result = await sequelize.transaction(async (transaction) => {
        const user = await User.create(
        { email, password, role: 'director' },
          { transaction }
        )

        const director = await DirectorProfil.create(
          {
            user_id: user.id,
            first_name,
            last_name,
            country,
            phone,
            school,
            social_links: social_links || '',
            birth_date: parsedBirthDate,
            bio,
          },
          { transaction }
        )

      return { user, director }
      })

      res.status(201).json(result)
    } catch (error) {
      res.status(400).json({ error: error.message })
    }
})

// PATCH update director (owner or admin)
router.patch(
  '/:user_id',
  authMiddleware,
  uploadMiddleware,
  validateRequest({ params: directorIdParams, body: directorUpdateSchema }),
  async (req, res) => {
    try {
      const userId = Number(req.params.user_id)
      const authId = Number(req.user?.id)

      if (!Number.isFinite(authId) || authId <= 0) {
        return res.status(401).json({ error: 'UNAUTHORIZED', message: 'user_id required' })
      }

      if (authId !== userId) {
        const user = await User.findByPk(authId)
        if (!user || user.role !== 'admin') {
          return res.status(403).json({ error: 'FORBIDDEN', message: 'not owner' })
        }
      }

      const director = await DirectorProfil.findByPk(userId)
      if (!director) {
        return res.status(404).json({ message: 'Director profile not found' })
      }

      if (authId !== userId) {
        const user = await User.findByPk(authId)
        if (!user || user.role !== 'admin') {
          return res.status(403).json({ error: 'FORBIDDEN', message: 'not owner' })
        }
      }

      const updates = { ...req.body }

      if (updates.birth_date) {
        const parsedDate = new Date(updates.birth_date)
        if (isNaN(parsedDate)) {
          return res.status(400).json({ error: 'Invalid birth date' })
        }
        updates.birth_date = parsedDate
      }

      if (req.files?.avatar?.[0]) {
        updates.avatar_url = `/uploads/${req.files.avatar[0].filename}`
      }

      await director.update(updates)

      res.status(200).json(director)
    } catch (error) {
      res.status(400).json({ error: error.message })
    }
  }
)

// DELETE director (admin only, cascade delete)
router.delete(
  '/:user_id',
  authMiddleware,
  validateRequest({ params: directorIdParams }),
  async (req, res) => {
    try {
      const authUser = await User.findByPk(req.user.id)
      if (!authUser || authUser.role !== 'admin') {
        return res.status(403).json({ error: 'FORBIDDEN' })
      }

      const userId = Number(req.params.user_id)

      await sequelize.transaction(async (transaction) => {
        const director = await DirectorProfil.findByPk(userId, { transaction })
        if (!director) {
          throw new Error('Director profile not found')
        }

        await director.destroy({ transaction })
        await User.destroy({ where: { id: userId }, transaction })
      })

      res.status(204).send()
    } catch (error) {
      if (error.message === 'Director profile not found') {
        return res.status(404).json({ message: error.message })
      }
      res.status(500).json({ error: error.message })
    }
  }
)

export default router
