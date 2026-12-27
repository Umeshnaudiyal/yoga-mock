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

const listLeads = asyncHandler(async (req, res) => {
  const result = await bookingService.listLeads(req.query);
  return sendSuccess(res, {
    message: 'Leads loaded.',
    data: result,
  });
});

const updateStatus = asyncHandler(async (req, res) => {
  const booking = await bookingService.updateBookingStatus(req.params.id, req.body.status);
  return sendSuccess(res, {
    message: 'Booking status updated.',
    data: { booking },
  });
});

const updateLead = asyncHandler(async (req, res) => {
  const booking = await bookingService.updateLead(req.params.id, req.body);
  return sendSuccess(res, {
    message: 'Lead updated.',
    data: { booking },
  });
});

const addFollowup = asyncHandler(async (req, res) => {
  const booking = await bookingService.addLeadFollowup(req.params.id, req.body, req.user);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Follow-up recorded.',
    data: { booking },
  });
});

const removeLead = asyncHandler(async (req, res) => {
  const deleted = await bookingService.deleteLead(req.params.id);
  return sendSuccess(res, {
    message: 'Lead removed.',
    data: deleted,
  });
});

const exportCsv = asyncHandler(async (req, res) => {
  const csv = await bookingService.exportLeadsCsv(req.query);
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="vedantyogkulam-leads.csv"');
  return res.status(200).send(csv);
});

const getFormOptions = asyncHandler(async (_req, res) => {
  const options = await bookingService.getFormOptions();
  return sendSuccess(res, {
    message: 'Enquiry form options loaded.',
    data: options,
  });
});

const updateFormOptions = asyncHandler(async (req, res) => {
  const options = await bookingService.updateFormOptions(req.body);
  return sendSuccess(res, {
    message: 'Enquiry form options updated.',
    data: options,
  });
});

module.exports = {
  create,
  list,
  listLeads,
  updateStatus,
  updateLead,
  addFollowup,
  removeLead,
  exportCsv,
  getFormOptions,
  updateFormOptions,
};
