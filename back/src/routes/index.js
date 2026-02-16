import express from 'express';

const router = express.Router();

/* GET home page. */
router.get('/', function (req, res, next) {
  // Au lieu de { title: 'Express' }, on utilise req.t()
  // 'welcome_title' est la clé qui sera créée dans tes JSON
  res.json({ 
    title: req.t('welcome_title', { defaultValue: 'Bienvenue sur Express' }) 
  });
});

export default router;