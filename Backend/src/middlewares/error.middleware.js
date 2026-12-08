const env = require('../config/env');
const ApiError = require('../utils/ApiError');

function normalizeError(err) {
  if (err instanceof ApiError) return err;

  if (err && err.name === 'MulterError') {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return new ApiError(
        400,
        'Uploaded image exceeds the 1 MB maximum file size. Please compress or resize it.',
        'FILE_TOO_LARGE'
      );
    }
    return new ApiError(400, err.message || 'File upload failed', 'UPLOAD_ERROR');
  }

  if (err && err.name === 'CastError') {
    return new ApiError(400, `Invalid ${err.path}: ${err.value}`, 'INVALID_ID');
  }

  if (err && err.code === 11000) {
    const duplicateField = Object.keys(err.keyPattern || {})[0] || 'resource';
    return new ApiError(
      409,
      `An account with this ${duplicateField} already exists`,
      'DUPLICATE_KEY',
      { field: duplicateField }
    );
  }

  if (err && err.name === 'ValidationError' && err.errors) {
    const fields = {};
    for (const [key, item] of Object.entries(err.errors)) {
      fields[key] = item.message;
    }
    return new ApiError(400, 'Database validation failed', 'MONGOOSE_VALIDATION_ERROR', { fields });
  }

  const statusCode = Number(err?.statusCode) || 500;
  const message =
    statusCode >= 500 && env.isProduction
      ? 'Internal server error'
      : err?.message || 'Internal server error';

  return new ApiError(statusCode, message, 'INTERNAL_ERROR');
}

function notFoundHandler(req, _res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`, 'NOT_FOUND'));
}

function errorHandler(err, _req, res, _next) {
  const normalized = normalizeError(err);

  if (!env.isProduction && normalized.statusCode >= 500) {
    console.error('[Error]', err);
  }

  const body = {
    success: false,
    code: normalized.code,
    message: normalized.message,
  };

  if (normalized.details) {
    body.details = normalized.details;
  }

  if (!env.isProduction && err?.stack && normalized.statusCode >= 500) {
    body.stack = err.stack;
  }

  return res.status(normalized.statusCode).json(body);
}

module.exports = {
  notFoundHandler,
  errorHandler,
};

