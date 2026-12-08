const asyncHandler = require('../../utils/asyncHandler');
const { sendSuccess } = require('../../utils/ApiResponse');
const bookingService = require('./booking.service');

const create = asyncHandler(async (req, res) => {
  const booking = await bookingService.createBooking(req.body, req.user);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Enquiry saved. Our Rishikesh teachers will reach out shortly.',
    data: { booking },
  });
});

const list = asyncHandler(async (req, res) => {
  const bookings = await bookingService.listBookings(req.user);
  return sendSuccess(res, {
    message: 'Bookings loaded.',
    data: { bookings },
    meta: { total: bookings.length },
  });
});

const updateStatus = asyncHandler(async (req, res) => {
  const booking = await bookingService.updateBookingStatus(req.params.id, req.body.status);
  return sendSuccess(res, {
    message: 'Booking status updated.',
    data: { booking },
  });
});

module.exports = {
  create,
  list,
  updateStatus,
};

