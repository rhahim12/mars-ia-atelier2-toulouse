import express from 'express';
import { Film } from '../src/models/index.js';
import checkSelectionPeriod from '../src/middleware/checkSelectionPeriod.js';

const router = express.Router();

/* GET all films */
router.get('/', async (req, res) => {
  try {
    const films = await Film.findAll({
      include: ['director', 'directorProfile']
    });
    res.status(200).json(films);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/* GET film by ID */
// router.get('/:id', async (req, res) => {
//   try {
//     const film = await Film.findByPk(req.params.id, {
//       include: ['director', 'directorProfile']
//     });
    
//     if (!film) {
//       return res.status(404).json({ message: 'Film non trouvé' });
//     }
    
//     res.status(200).json(film);
//   } catch (error) {
//     res.status(500).json({ error: error.message });
//   }
// });

/* POST movie (soumission) */
router.post('/', checkSelectionPeriod, async (req, res) => {
  try {
    const film = await Film.create(req.body);
    res.status(201).json({
      message: 'Film soumis avec succès (période active)',
      film: film
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

/* PUT movie (modification) */
router.put('/:id', checkSelectionPeriod, async (req, res) => {
  try {
    const film = await Film.findByPk(req.params.id);
    
    if (!film) {
      return res.status(404).json({ message: 'Film non trouvé' });
    }
    
    await film.update(req.body);
    res.status(200).json({
      message: 'Modification du film autorisée (période active)',
      film: film
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

/* DELETE film */
router.delete('/:id', checkSelectionPeriod, async (req, res) => {
  try {
    const film = await Film.findByPk(req.params.id);
    
    if (!film) {
      return res.status(404).json({ message: 'Film non trouvé' });
    }
    
    await film.destroy();
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});



router.get('/title', async (req, res) => {

  try {
    const film = await Film.findAll()
    
    if (!film) {
      return res.status(404).json({ message: 'il faut tester' });
    }
    
    res.status(200).json(film);
  } catch (error) {
    // res.status(500).json({ error: error.message });
  }
});

export default router;