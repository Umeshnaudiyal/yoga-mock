const express = require('express');
const { authenticate, optionalAuthenticate } = require('../../middlewares/auth.middleware');
const { authorizePermission } = require('../../middlewares/authorize.middleware');
const validate = require('../../middlewares/validate.middleware');
const classController = require('./class.controller');
const { classPayloadSchema, classStatusSchema } = require('./class.validation');

const router = express.Router();

router.get('/', optionalAuthenticate, classController.getClasses);
router.get('/:slugOrId', optionalAuthenticate, classController.getClassDetail);

router.post(
  '/',
  authenticate,
  authorizePermission('classes:manage'),
  validate({ body: classPayloadSchema }),
  classController.createClass
);

router.put(
  '/:id',
  authenticate,
  authorizePermission('classes:manage'),
  validate({ body: classPayloadSchema }),
  classController.updateClass
);

router.patch(
  '/:id/status',
  authenticate,
  authorizePermission('classes:manage'),
  validate({ body: classStatusSchema }),
  classController.updateClassStatus
);

router.delete(
  '/:id',
  authenticate,
  authorizePermission('classes:manage'),
  classController.deleteClass
);

module.exports = router;

