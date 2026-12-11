const fs = require('fs');
const path = require('path');
const multer = require('multer');
const ApiError = require('../utils/ApiError');

const UPLOADS_ROOT = process.env.VERCEL
  ? path.resolve('/tmp', 'uploads')
  : path.resolve(__dirname, '../../uploads');
const MAX_MEDIA_FILE_BYTES = 4 * 1024 * 1024; // 4 MB max per image / animated GIF upload
const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.svg', '.avif']);

function ensureUploadDirectory() {
  const now = new Date();
  const year = String(now.getFullYear());
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const targetDir = path.join(UPLOADS_ROOT, year, month);
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }
  return { targetDir, year, month };
}

const storage = multer.diskStorage({
  destination(_req, _file, cb) {
    try {
      const { targetDir } = ensureUploadDirectory();
      cb(null, targetDir);
    } catch (error) {
      cb(error);
    }
  },
  filename(_req, file, cb) {
    const ext = path.extname(file.originalname).toLowerCase() || '.webp';
    const rawBase = path.basename(file.originalname, ext);
    const safeBase =
      rawBase
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 48) || 'yoga-media';
    cb(null, `${safeBase}-${Date.now()}${ext}`);
  },
});

function imageFileFilter(_req, file, cb) {
  const ext = path.extname(file.originalname).toLowerCase();
  const mime = String(file.mimetype || '').toLowerCase();
  const isAllowedExt = ALLOWED_EXTENSIONS.has(ext);
  const isAllowedMime = mime.startsWith('image/');

  if (isAllowedExt && isAllowedMime) {
    return cb(null, true);
  }

  return cb(
    new ApiError(
      400,
      `Unsupported image format "${ext || file.originalname}". Allowed formats: JPG, PNG, WebP, GIF, SVG, AVIF.`,
      'INVALID_FILE_TYPE'
    ),
    false
  );
}

const uploadMiddleware = multer({
  storage,
  fileFilter: imageFileFilter,
  limits: {
    fileSize: MAX_MEDIA_FILE_BYTES,
  },
});

module.exports = {
  UPLOADS_ROOT,
  MAX_MEDIA_FILE_BYTES,
  uploadMiddleware,
};

