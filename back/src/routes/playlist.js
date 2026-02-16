import express from 'express';
import { Playlist } from '../models/index.js';

const router = express.Router();

router.get('/', async function(req, res, next) {
  try {
    const playlist = await Playlist.findAll();
    res.json(playlist);
  } catch (error) {
    next(error);
  }
});




export default router;
