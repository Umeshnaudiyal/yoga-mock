const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const env = require('./config/env');
const { connectDatabase } = require('./config/database');
const { apiLimiter } = require('./middlewares/rateLimiter.middleware');
const { errorHandler, notFoundHandler } = require('./middlewares/error.middleware');
const { UPLOADS_ROOT } = require('./middlewares/upload.middleware');
const apiV1Routes = require('./routes');

const app = express();

app.set('trust proxy', 1);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);
const ALLOWED_DEFAULT_ORIGINS = new Set([
  'http://localhost:3000',
  'http://localhost:3001',
  'http://127.0.0.1:3000',
  'https://yoga-mock.vercel.app',
  'https://vedantyogkulam.com',
  'https://www.vedantyogkulam.com',
]);

function normalizeOrigin(value) {
  return String(value || '')
    .trim()
    .replace(/\/+$/, '')
    .toLowerCase();
}

const configuredOrigins = new Set(env.frontendUrls.map(normalizeOrigin).filter(Boolean));

function isAllowedOrigin(origin) {
  if (!origin) return true;
  const normalized = normalizeOrigin(origin);
  if (ALLOWED_DEFAULT_ORIGINS.has(normalized) || configuredOrigins.has(normalized)) {
    return true;
  }
  if (/^https:\/\/([a-z0-9-]+\.)?vedantyogkulam\.com$/i.test(normalized)) {
    return true;
  }
  if (/^https:\/\/(yoga-mock|vedantyogkulam)(-[a-z0-9-]+)?\.vercel\.app$/i.test(normalized)) {
    return true;
  }
  return false;
}

const corsOptions = {
  origin(origin, callback) {
    if (isAllowedOrigin(origin)) {
      return callback(null, true);
    }
    return callback(null, false);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-internal-auth-secret'],
  optionsSuccessStatus: 204,
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));
app.use(cookieParser());
app.use(morgan(env.isProduction ? 'combined' : 'dev'));
app.use('/uploads', express.static(UPLOADS_ROOT));
app.use('/api', apiLimiter);

app.get('/', (_req, res) => {
  res.json({
    success: true,
    message: 'VEDANTYOGKULAM Backend API',
    docs: '/api/v1/health',
  });
});

app.use('/api/v1', async (_req, _res, next) => {
  try {
    await connectDatabase();
    next();
  } catch (error) {
    next(error);
  }
});

app.use('/api/v1', apiV1Routes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;

