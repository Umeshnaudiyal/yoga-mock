const express = require('express');
const { ROLES } = require('../../constants/roles');
const { authenticate, optionalAuthenticate } = require('../../middlewares/auth.middleware');
const { authorizeRoles } = require('../../middlewares/authorize.middleware');
const { uploadMiddleware } = require('../../middlewares/upload.middleware');
const mediaController = require('./media.controller');

const router = express.Router();

router.get('/', optionalAuthenticate, mediaController.listMedia);
router.get('/home-gallery', mediaController.getHomeGallery);
router.put(
  '/home-gallery/reorder',
  authenticate,
  authorizeRoles(ROLES.ADMIN, ROLES.INSTRUCTOR),
  mediaController.reorderHomeGallery
);
router.get('/:id', optionalAuthenticate, mediaController.getMediaById);

router.post(
  '/upload',
  authenticate,
  authorizeRoles(ROLES.ADMIN, ROLES.INSTRUCTOR),
  uploadMiddleware.single('image'),
  mediaController.uploadMedia
);

router.post(
  '/bulk-delete',
  authenticate,
  authorizeRoles(ROLES.ADMIN, ROLES.INSTRUCTOR),
  mediaController.bulkDeleteMedia
);

router.put(
  '/:id',
  authenticate,
  authorizeRoles(ROLES.ADMIN, ROLES.INSTRUCTOR),
  mediaController.updateMedia
);

router.patch(
  '/:id',
  authenticate,
  authorizeRoles(ROLES.ADMIN, ROLES.INSTRUCTOR),
  mediaController.updateMedia
);

router.delete(
  '/:id',
  authenticate,
  authorizeRoles(ROLES.ADMIN, ROLES.INSTRUCTOR),
  mediaController.deleteMedia
);

module.exports = router;

