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
  'https://yoga-mock.vercel.app',
  'https://vedantyogkulam.com',
]);

function isAllowedOrigin(origin) {
  if (!origin) return true;
  if (ALLOWED_DEFAULT_ORIGINS.has(origin) || env.frontendUrls.includes(origin)) {
    return true;
  }
  return /^https:\/\/yoga-mock(-[a-z0-9-]+)?\.vercel\.app$/i.test(origin);
}

app.use(
  cors({
    origin(origin, callback) {
      if (isAllowedOrigin(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} not allowed by CORS`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-internal-auth-secret'],
    optionsSuccessStatus: 204,
  })
);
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

