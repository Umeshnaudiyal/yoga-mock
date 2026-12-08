const { ROLES } = require('../../constants/roles');
const ApiError = require('../../utils/ApiError');
const { Booking } = require('./booking.model');

async function createBooking(payload, currentUser) {
  const booking = await Booking.create({
    ...payload,
    user: currentUser ? currentUser._id : null,
  });

  return booking.toSafeJSON();
}

async function listBookings(user) {
  const isStaff = user.role === ROLES.ADMIN || user.role === ROLES.INSTRUCTOR;
  const filter = isStaff ? {} : { $or: [{ user: user._id }, { email: user.email }] };

  const bookings = await Booking.find(filter).sort({ createdAt: -1 }).limit(50);
  return bookings.map((item) => item.toSafeJSON());
}

async function updateBookingStatus(bookingId, status) {
  const booking = await Booking.findByIdAndUpdate(
    bookingId,
    { status },
    { new: true, runValidators: true }
  );

  if (!booking) {
    throw new ApiError(404, 'Booking enquiry not found', 'NOT_FOUND');
  }

  return booking.toSafeJSON();
}

module.exports = {
  createBooking,
  listBookings,
  updateBookingStatus,
};

