import fs from 'fs';
import path from 'path';
import multer from 'multer';

const uploadDir = path.resolve('uploads');
fs.mkdirSync(uploadDir, { recursive: true });

const toPositiveInt = (value, fallback) => {
  const parsed = Number.parseInt(String(value ?? ''), 10);
  if (!Number.isFinite(parsed) || parsed <= 0) return fallback;
  return parsed;
};

const maxFileSizeMb = toPositiveInt(process.env.UPLOAD_MAX_FILE_SIZE_MB, 2048);
const maxFileSizeBytes = maxFileSizeMb * 1024 * 1024;

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, `${Date.now()}-${safeName}`);
  },
});

const imageExt = new Set(['.jpg', '.jpeg', '.png', '.webp']);
const videoExt = new Set(['.mp4', '.mov', '.avi', '.mkv']);
const subtitleExt = new Set(['.srt']);

const imageMime = new Set(['image/jpeg', 'image/png', 'image/webp']);
const videoMime = new Set([
  'video/mp4',
  'video/quicktime',
  'video/x-msvideo',
  'video/x-matroska',
]);
const subtitleMime = new Set(['application/x-subrip', 'text/plain', 'application/octet-stream']);

const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname || '').toLowerCase();
  const type = file.mimetype;
  const field = file.fieldname;

  if (field === 'poster' || field === 'avatar' || field === 'gallery') {
    if (imageExt.has(ext) && imageMime.has(type)) return cb(null, true);
    return cb(new Error('Invalid image file type'), false);
  }

  if (field === 'video') {
    if (videoExt.has(ext) && videoMime.has(type)) return cb(null, true);
    return cb(new Error('Invalid video file type'), false);
  }

  if (field === 'subtitles') {
    if (subtitleExt.has(ext) && subtitleMime.has(type)) return cb(null, true);
    return cb(new Error('Invalid subtitle file type'), false);
  }

  return cb(new Error('Invalid upload field'), false);
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: maxFileSizeBytes },
});

export default upload.fields([
  { name: 'poster', maxCount: 1 },
  { name: 'video', maxCount: 1 },
  { name: 'subtitles', maxCount: 1 },
  { name: 'gallery', maxCount: 10 },
  { name: 'avatar', maxCount: 1 },
]);
