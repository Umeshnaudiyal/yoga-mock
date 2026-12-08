const express = require('express');
const { ROLES } = require('../../constants/roles');
const { authenticate } = require('../../middlewares/auth.middleware');
const { authorizeRoles } = require('../../middlewares/authorize.middleware');
const validate = require('../../middlewares/validate.middleware');
const userController = require('./user.controller');
const {
  listUsersQuerySchema,
  updateMemberRoleSchema,
  updateProfileSchema,
} = require('./user.validation');

const router = express.Router();

router.use(authenticate);

router.get('/dashboard-summary', userController.dashboardSummary);
router.patch('/me', validate({ body: updateProfileSchema }), userController.updateMe);

router.get(
  '/',
  authorizeRoles(ROLES.ADMIN),
  validate({ query: listUsersQuerySchema }),
  userController.listUsers
);

router.patch(
  '/:id/role',
  authorizeRoles(ROLES.ADMIN),
  validate({ body: updateMemberRoleSchema }),
  userController.updateMemberRole
);

module.exports = router;

