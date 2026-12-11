const express = require('express');
const { authenticate, optionalAuthenticate } = require('../../middlewares/auth.middleware');
const { authorizePermission } = require('../../middlewares/authorize.middleware');
const validate = require('../../middlewares/validate.middleware');
const bannerController = require('./banner.controller');
const { bannerPayloadSchema } = require('./banner.validation');

const router = express.Router();

router.get('/', optionalAuthenticate, bannerController.getBanners);

router.post(
  '/',
  authenticate,
  authorizePermission('classes:manage'),
  validate({ body: bannerPayloadSchema }),
  bannerController.createBanner
);

router.put(
  '/:id',
  authenticate,
  authorizePermission('classes:manage'),
  validate({ body: bannerPayloadSchema }),
  bannerController.updateBanner
);

router.delete(
  '/:id',
  authenticate,
  authorizePermission('classes:manage'),
  bannerController.deleteBanner
);

module.exports = router;

