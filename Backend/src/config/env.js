const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const nodeEnv = process.env.NODE_ENV || 'development';

const env = Object.freeze({
  nodeEnv,
  isProduction: nodeEnv === 'production',
  port: Number(process.env.PORT) || 5000,
  mongodbUri: process.env.MONGODB_URI || 'mongodb+srv://dsomcrm_db_user:TwmtGhdeQ9pzjXcQ@cluster0.s7j8x4x.mongodb.net/',
  frontendUrls: (
    process.env.FRONTEND_URL || 'http://localhost:3000,https://vedantyogkulam.com'
  )
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  jwt: Object.freeze({
    accessSecret:
      process.env.JWT_ACCESS_SECRET || 'ry_dev_access_secret_2026_change_in_production',
    refreshSecret:
      process.env.JWT_REFRESH_SECRET || 'ry_dev_refresh_secret_2026_change_in_production',
    accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  }),
  internalAuthSecret:
    process.env.INTERNAL_AUTH_SECRET || 'ry_internal_oauth_bridge_2026_change_in_production',
  autoSeedDemo: process.env.AUTO_SEED_DEMO === 'true',
  seedUsers: Object.freeze({
    adminEmail: process.env.SEED_ADMIN_EMAIL || 'admin@vedantyogkulam.com',
    adminPassword: process.env.SEED_ADMIN_PASSWORD || 'VedantAdmin@2026',
    instructorEmail: process.env.SEED_INSTRUCTOR_EMAIL || 'acharya@vedantyogkulam.com',
    instructorPassword: process.env.SEED_INSTRUCTOR_PASSWORD || 'VedantGuru@2026',
    studentEmail: process.env.SEED_STUDENT_EMAIL || 'student@vedantyogkulam.com',
    studentPassword: process.env.SEED_STUDENT_PASSWORD || 'YogaStudent@2026',
  }),
});

module.exports = env;

