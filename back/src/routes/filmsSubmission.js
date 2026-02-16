import express from 'express';
import {
  submitFilm,
  submitFilmAsync,
  getFilmSubmissionStatus,
} from '../controllers/FilmsSubmission.js';


import authMiddleware from '../middleware/auth.js';
import uploadMiddleware from '../middleware/upload.js';


const router = express.Router();

/**
 * POST /films/submit
 */
router.post(
  '/submit',
  authMiddleware,     // injecte req.user
  uploadMiddleware,   // injecte req.files (poster, gallery, subtitles)
  submitFilm
);

router.post(
  '/submit-async',
  authMiddleware,
  uploadMiddleware,
  submitFilmAsync
);

router.get(
  '/submit-status/:task_id',
  authMiddleware,
  getFilmSubmissionStatus
);

export default router;
