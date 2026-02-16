import express from 'express'
import { DirectorProfil } from '../src/models/index.js'

const router = express.Router()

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
router.get('/:user_id', async (req, res) => {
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
router.post('/', async (req, res) => {
  try {
    const {
      first_name,
      last_name,
      country,
      phone,
      school,
      social_links,
      birth_date,
      bio,
    } = req.body

    // Validation simple
    if (!first_name || !last_name || !country || !school || !bio || !birth_date) {
      return res.status(400).json({
        error: 'first_name, last_name, country, school, birth_date and bio are required',
      })
    }

    const director = await DirectorProfil.create({
      first_name,
      last_name,
      country,
      phone,
      school,
      social_links: social_links || '',
      birth_date,
      bio,
    })

    res.status(201).json(director)
  } catch (error) {
    res.status(400).json({ error: error.message })
  }
})

// PUT update a director profile
router.put('/:user_id', async (req, res) => {
  try {
    const director = await DirectorProfil.findByPk(req.params.user_id)

    if (!director) {
      return res.status(404).json({ message: 'Director profile not found' })
    }

    await director.update(req.body)
    res.status(200).json(director)
  } catch (error) {
    res.status(400).json({ error: error.message })
  }
})

// DELETE a director profile
router.delete('/:user_id', async (req, res) => {
  try {
    const director = await DirectorProfil.findByPk(req.params.user_id)

    if (!director) {
      return res.status(404).json({ message: 'Director profile not found' })
    }

    await director.destroy()
    res.status(204).send()
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

export default router

