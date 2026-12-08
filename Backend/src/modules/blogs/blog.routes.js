const express = require('express');
const { ROLES } = require('../../constants/roles');
const { authenticate, optionalAuthenticate } = require('../../middlewares/auth.middleware');
const { authorizeRoles } = require('../../middlewares/authorize.middleware');
const validate = require('../../middlewares/validate.middleware');
const {
  createBlogSchema,
  updateBlogSchema,
  createCategorySchema,
} = require('./blog.validation');
const blogController = require('./blog.controller');

const router = express.Router();

router.get('/categories', blogController.listCategories);
router.post(
  '/categories',
  authenticate,
  authorizeRoles(ROLES.ADMIN, ROLES.INSTRUCTOR),
  validate(createCategorySchema),
  blogController.createCategory
);

router.get('/', optionalAuthenticate, blogController.listBlogs);
router.get('/:slugOrId', optionalAuthenticate, blogController.getBlog);

router.post(
  '/',
  authenticate,
  authorizeRoles(ROLES.ADMIN, ROLES.INSTRUCTOR),
  validate(createBlogSchema),
  blogController.createBlog
);

router.put(
  '/:id',
  authenticate,
  authorizeRoles(ROLES.ADMIN, ROLES.INSTRUCTOR),
  validate(updateBlogSchema),
  blogController.updateBlog
);

router.patch(
  '/:id',
  authenticate,
  authorizeRoles(ROLES.ADMIN, ROLES.INSTRUCTOR),
  validate(updateBlogSchema),
  blogController.updateBlog
);

router.delete(
  '/:id',
  authenticate,
  authorizeRoles(ROLES.ADMIN, ROLES.INSTRUCTOR),
  blogController.deleteBlog
);

module.exports = router;

