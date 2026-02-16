import createError from 'http-errors';
import express from 'express';
import path from 'path';
import cookieParser from 'cookie-parser';
import logger from 'morgan';
import { fileURLToPath } from 'url';
import cors from "cors";
import i18nextMiddleware from 'i18next-http-middleware';
import dotenv from 'dotenv';
import multer from 'multer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../../.env') });

import db from './models/index.js';

import annotationRouter from './routes/annotation.js';
import collaboratorsRouter from './routes/collaborator.js';
import directorProfilRouter from './routes/directorProfil.js';
import indexRouter from './routes/index.js';
import filmRouter from './routes/film.js';
import filmsSubmissionRouter from './routes/filmsSubmission.js';
import usersRouter from './routes/users.js';
import authRouter from './routes/auth.js';
import notificationsRouter from './routes/notifications.js';
import partnersRouter from './routes/partners.js';
import playlistRouter from './routes/playlist.js';
import juryProfileRouter from './routes/juryProfiles.js';
import newsletterRouter from './routes/newsletters.js';
import pricesRouter from './routes/Prices.js';
import commentsRouter from './routes/Comments.js';
import selectionPeriodRouter from './routes/selectionPeriod.js';
import comiteListsRouter from './routes/comiteLists.js';
import comiteFilmsRouter from './routes/comiteFilms.js';
import comiteAssignmentsRouter from './routes/comiteAssignments.js';
import youtubeRouter from './routes/youtube.js';
import adminControlRouter from './routes/adminControl.js';
import i18n from './middleware/i18n.js';

const app = express();

// Sync Sequelize models (use migrations for schema changes)
db.sequelize.sync();

// Activation CORS pour autoriser le front (Vite sur http://localhost:5173)
app.use(cors({
  origin: 'http://localhost:5173', // ou '*' si tu veux ouvrir à tous
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true,
}));
app.use(i18nextMiddleware.handle(i18n)); // Active l'automatisation globale

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'jade');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/', indexRouter);
app.use('/annotations', annotationRouter);
app.use('/collaborators', collaboratorsRouter);
app.use('/director-Profiles', directorProfilRouter);
app.use('/films', filmRouter);
app.use('/films-Submissions', filmsSubmissionRouter);
app.use('/users', usersRouter);
app.use('/auth', authRouter);
app.use('/notifications', notificationsRouter);
app.use('/partners', partnersRouter);
app.use('/playlist', playlistRouter);
app.use('/prices', pricesRouter);
app.use('/comments', commentsRouter);
app.use('/uploads', express.static('uploads'));
app.use('/jury-profiles', juryProfileRouter);
app.use('/newsletters', newsletterRouter);
app.use('/youtube', youtubeRouter);
app.use('/admin/selection-period', selectionPeriodRouter);
app.use('/admin/comite-assignments', comiteAssignmentsRouter);
app.use('/admin', adminControlRouter);
app.use('/comite-lists', comiteListsRouter);
app.use('/comite-films', comiteFilmsRouter);

const apiRouter = express.Router();
apiRouter.use('/annotations', annotationRouter);
apiRouter.use('/collaborators', collaboratorsRouter);
apiRouter.use('/director-profiles', directorProfilRouter);
apiRouter.use('/films', filmRouter);
apiRouter.use('/films-submissions', filmsSubmissionRouter);
apiRouter.use('/users', usersRouter);
apiRouter.use('/auth', authRouter);
apiRouter.use('/notifications', notificationsRouter);
apiRouter.use('/partners', partnersRouter);
apiRouter.use('/playlist', playlistRouter);
apiRouter.use('/prices', pricesRouter);
apiRouter.use('/comments', commentsRouter);
apiRouter.use('/jury-profiles', juryProfileRouter);
apiRouter.use('/newsletters', newsletterRouter);
apiRouter.use('/youtube', youtubeRouter);
apiRouter.use('/admin/selection-period', selectionPeriodRouter);
apiRouter.use('/admin/comite-assignments', comiteAssignmentsRouter);
apiRouter.use('/admin', adminControlRouter);
apiRouter.use('/comite-lists', comiteListsRouter);
apiRouter.use('/comite-films', comiteFilmsRouter);
app.use('/api', apiRouter);

// catch 404 and forward to error handler
app.use(function (req, res, next) {
  next(createError(404));
});

// error handler
app.use(function (err, req, res, next) {
  const accepts = String(req.headers.accept || '').toLowerCase();
  const isApiRequest =
    String(req.originalUrl || '').startsWith('/api/') ||
    accepts.includes('application/json');

  if (isApiRequest) {
    const multerError = err instanceof multer.MulterError || err?.name === 'MulterError';
    if (multerError && err?.code === 'LIMIT_FILE_SIZE') {
      const maxMb = Number.parseInt(String(process.env.UPLOAD_MAX_FILE_SIZE_MB || '2048'), 10);
      return res.status(413).json({
        error: 'FILE_TOO_LARGE',
        message: `File too large. Max allowed size is ${Number.isFinite(maxMb) ? maxMb : 2048} MB per file.`,
      });
    }

    const status = Number(err?.status || err?.statusCode) || 500;
    return res.status(status).json({
      error: err?.code || 'INTERNAL_SERVER_ERROR',
      message: err?.message || 'Unexpected server error.',
      ...(process.env.NODE_ENV !== 'production' && err?.stack ? { detail: err.stack } : {}),
    });
  }

  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  res.status(err.status || 500);
  res.render('error');
});




export default app;
