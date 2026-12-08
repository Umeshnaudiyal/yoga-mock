const express = require('express');
const { authenticate, verifyInternalSecret } = require('../../middlewares/auth.middleware');
const { authLimiter } = require('../../middlewares/rateLimiter.middleware');
const validate = require('../../middlewares/validate.middleware');
const authController = require('./auth.controller');
const {
  changePasswordSchema,
  googleOAuthSyncSchema,
  loginSchema,
  refreshTokenSchema,
  registerSchema,
} = require('./auth.validation');

const router = express.Router();

router.post('/register', authLimiter, validate({ body: registerSchema }), authController.register);
router.post('/login', authLimiter, validate({ body: loginSchema }), authController.login);
router.post('/refresh', authLimiter, validate({ body: refreshTokenSchema }), authController.refresh);

router.post(
  '/oauth/google',
  verifyInternalSecret,
  validate({ body: googleOAuthSyncSchema }),
  authController.googleOAuthSync
);

router.post('/logout', authenticate, authController.logout);
router.get('/me', authenticate, authController.me);
router.patch(
  '/password',
  authenticate,
  validate({ body: changePasswordSchema }),
  authController.changePassword
);

module.exports = router;

