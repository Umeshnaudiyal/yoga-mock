const express = require('express');
const { ROLES } = require('../../constants/roles');
const { authenticate, optionalAuthenticate } = require('../../middlewares/auth.middleware');
const { authorizeRoles } = require('../../middlewares/authorize.middleware');
const validate = require('../../middlewares/validate.middleware');
const bookingController = require('./booking.controller');
const { createBookingSchema, updateBookingStatusSchema } = require('./booking.validation');

const router = express.Router();

router.post(
  '/',
  optionalAuthenticate,
  validate({ body: createBookingSchema }),
  bookingController.create
);

router.get('/', authenticate, bookingController.list);

router.patch(
  '/:id/status',
  authenticate,
  authorizeRoles(ROLES.ADMIN, ROLES.INSTRUCTOR),
  validate({ body: updateBookingStatusSchema }),
  bookingController.updateStatus
);

module.exports = router;

