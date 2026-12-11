const express = require('express');
const { authenticate, optionalAuthenticate } = require('../../middlewares/auth.middleware');
const { authorizePermission } = require('../../middlewares/authorize.middleware');
const validate = require('../../middlewares/validate.middleware');
const courseController = require('./course.controller');
const { coursePayloadSchema, coursePackSchema } = require('./course.validation');

const router = express.Router();

router.get('/', optionalAuthenticate, courseController.getCourses);
router.get('/packs', courseController.getCoursePacks);
router.post(
  '/packs',
  authenticate,
  authorizePermission('classes:manage'),
  validate({ body: coursePackSchema }),
  courseController.createCoursePack
);
router.get('/:slug', optionalAuthenticate, courseController.getCourseDetail);

router.post(
  '/',
  authenticate,
  authorizePermission('classes:manage'),
  validate({ body: coursePayloadSchema }),
  courseController.createCourse
);

router.put(
  '/:id',
  authenticate,
  authorizePermission('classes:manage'),
  validate({ body: coursePayloadSchema }),
  courseController.updateCourse
);

router.delete(
  '/:id',
  authenticate,
  authorizePermission('classes:manage'),
  courseController.deleteCourse
);

module.exports = router;
