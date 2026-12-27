const { z } = require('zod');
const {
  BOOKING_STATUSES,
  LEAD_STAGES,
  LEAD_TEMPERATURES,
} = require('./booking.model');

const createBookingSchema = z.object({
  fullName: z.string().trim().min(2, 'Please provide your name').max(100),
  email: z.string().trim().email('Please provide a valid email address').toLowerCase(),
  phone: z.string().trim().max(30).optional().default(''),
  programInterest: z.string().trim().max(120).optional().default('1-on-1 Free Trial'),
  preferredLocation: z.string().trim().max(120).optional().default('Live Online (Worldwide)'),
  preferredTiming: z.string().trim().max(120).optional().default('Morning Batch · 6:30 AM IST'),
  query: z.string().trim().max(1200).optional().default(''),
  source: z.string().trim().max(60).optional().default('booking_modal'),
  leadTemperature: z.enum(LEAD_TEMPERATURES).optional(),
  leadStage: z.enum(LEAD_STAGES).optional(),
  notes: z.string().trim().max(2000).optional().default(''),
});

const updateBookingStatusSchema = z.object({
  status: z.enum(BOOKING_STATUSES),
});

const updateLeadSchema = z.object({
  fullName: z.string().trim().min(2).max(100).optional(),
  email: z.string().trim().email().toLowerCase().optional(),
  phone: z.string().trim().max(30).optional(),
  programInterest: z.string().trim().max(120).optional(),
  preferredLocation: z.string().trim().max(120).optional(),
  preferredTiming: z.string().trim().max(120).optional(),
  query: z.string().trim().max(1200).optional(),
  status: z.enum(BOOKING_STATUSES).optional(),
  leadTemperature: z.enum(LEAD_TEMPERATURES).optional(),
  leadStage: z.enum(LEAD_STAGES).optional(),
  notes: z.string().trim().max(2000).optional(),
});

const addFollowupSchema = z.object({
  status: z.string().trim().min(1, 'Follow-up status is required').max(80),
  remarks: z.string().trim().max(1000).optional().default(''),
  nextFollowUpDate: z.string().trim().optional().nullable(),
  nextFollowUpTime: z.string().trim().max(30).optional().default(''),
  leadStage: z.enum(LEAD_STAGES).optional(),
  leadTemperature: z.enum(LEAD_TEMPERATURES).optional(),
});

const optionItemSchema = z.object({
  value: z.string().trim().min(1, 'Value is required').max(120),
  label: z.string().trim().min(1, 'Label is required').max(80),
  hint: z.string().trim().max(120).optional().default(''),
});

const updateFormOptionsSchema = z.object({
  programOptions: z.array(optionItemSchema).min(1, 'At least one program option is required'),
  locationOptions: z.array(optionItemSchema).min(1, 'At least one location option is required'),
});

module.exports = {
  createBookingSchema,
  updateBookingStatusSchema,
  updateLeadSchema,
  addFollowupSchema,
  updateFormOptionsSchema,
};

