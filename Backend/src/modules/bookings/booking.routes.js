const express = require('express');
const { ROLES } = require('../../constants/roles');
const { authenticate, optionalAuthenticate } = require('../../middlewares/auth.middleware');
const { authorizeRoles } = require('../../middlewares/authorize.middleware');
const validate = require('../../middlewares/validate.middleware');
const bookingController = require('./booking.controller');
const {
  createBookingSchema,
  updateBookingStatusSchema,
  updateLeadSchema,
  addFollowupSchema,
  updateFormOptionsSchema,
} = require('./booking.validation');

const router = express.Router();

router.post(
  '/',
  optionalAuthenticate,
  validate({ body: createBookingSchema }),
  bookingController.create
);

router.get('/form-options', bookingController.getFormOptions);

router.put(
  '/form-options',
  authenticate,
  authorizeRoles(ROLES.ADMIN, ROLES.INSTRUCTOR),
  validate({ body: updateFormOptionsSchema }),
  bookingController.updateFormOptions
);

router.get('/', authenticate, bookingController.list);

router.get(
  '/leads',
  authenticate,
  authorizeRoles(ROLES.ADMIN, ROLES.INSTRUCTOR),
  bookingController.listLeads
);

router.get(
  '/leads/export/csv',
  authenticate,
  authorizeRoles(ROLES.ADMIN, ROLES.INSTRUCTOR),
  bookingController.exportCsv
);

router.patch(
  '/leads/:id',
  authenticate,
  authorizeRoles(ROLES.ADMIN, ROLES.INSTRUCTOR),
  validate({ body: updateLeadSchema }),
  bookingController.updateLead
);

router.post(
  '/leads/:id/followup',
  authenticate,
  authorizeRoles(ROLES.ADMIN, ROLES.INSTRUCTOR),
  validate({ body: addFollowupSchema }),
  bookingController.addFollowup
);

router.delete(
  '/leads/:id',
  authenticate,
  authorizeRoles(ROLES.ADMIN),
  bookingController.removeLead
);

router.patch(
  '/:id/status',
  authenticate,
  authorizeRoles(ROLES.ADMIN, ROLES.INSTRUCTOR),
  validate({ body: updateBookingStatusSchema }),
  bookingController.updateStatus
);

module.exports = router;
