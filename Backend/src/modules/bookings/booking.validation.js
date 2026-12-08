const { z } = require('zod');
const { BOOKING_STATUSES } = require('./booking.model');

const createBookingSchema = z.object({
  fullName: z.string().trim().min(2, 'Please provide your name').max(100),
  email: z.string().trim().email('Please provide a valid email address').toLowerCase(),
  phone: z.string().trim().max(30).optional().default(''),
  programInterest: z.string().trim().max(120).optional().default('1-on-1 Free Trial'),
  preferredLocation: z.string().trim().max(120).optional().default('Live Online (Worldwide)'),
  preferredTiming: z.string().trim().max(120).optional().default('Morning Batch · 6:30 AM IST'),
  query: z.string().trim().max(1200).optional().default(''),
});

const updateBookingStatusSchema = z.object({
  status: z.enum(BOOKING_STATUSES),
});

module.exports = {
  createBookingSchema,
  updateBookingStatusSchema,
};

