const { ROLES } = require('../../constants/roles');
const ApiError = require('../../utils/ApiError');
const { Booking } = require('./booking.model');
const {
  BookingConfig,
  DEFAULT_LOCATION_OPTIONS,
  DEFAULT_PROGRAM_OPTIONS,
} = require('./bookingConfig.model');

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function getDayBounds(date = new Date()) {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  return { start, end };
}

function buildLeadFilter(query = {}) {
  const filter = {};
  const { start: todayStart, end: todayEnd } = getDayBounds();

  if (query.search && String(query.search).trim()) {
    const rx = new RegExp(escapeRegex(String(query.search).trim()), 'i');
    filter.$or = [
      { fullName: rx },
      { email: rx },
      { phone: rx },
      { programInterest: rx },
      { preferredLocation: rx },
      { query: rx },
      { notes: rx },
    ];
  }

  if (query.programInterest) filter.programInterest = query.programInterest;
  if (query.preferredLocation) filter.preferredLocation = query.preferredLocation;
  if (query.source) filter.source = query.source;
  if (query.leadTemperature) filter.leadTemperature = query.leadTemperature;
  if (query.leadStage) filter.leadStage = query.leadStage;
  if (query.status) filter.status = query.status;

  const quick = query.quickFilter;
  if (quick === 'todayLeads') {
    filter.createdAt = { $gte: todayStart, $lt: todayEnd };
  } else if (quick === 'todayFollowUp') {
    filter.nextFollowUpDate = { $gte: todayStart, $lt: todayEnd };
    filter.leadStage = { $nin: ['Enrolled', 'Not Interested'] };
  } else if (quick === 'delayedFollowUp') {
    filter.nextFollowUpDate = { $ne: null, $lt: todayStart };
    filter.leadStage = { $nin: ['Enrolled', 'Not Interested'] };
    filter.status = { $ne: 'cancelled' };
  } else if (quick === 'fresh') {
    filter.leadTemperature = 'fresh';
  } else if (quick === 'hot') {
    filter.leadTemperature = 'hot';
  } else if (quick === 'warm') {
    filter.leadTemperature = 'warm';
  } else if (quick === 'cold') {
    filter.leadTemperature = 'cold';
  } else if (quick === 'enrolled') {
    filter.$or = [{ leadStage: 'Enrolled' }, { status: 'confirmed' }, { status: 'completed' }];
  } else if (quick === 'cancelled') {
    filter.$or = [{ status: 'cancelled' }, { leadStage: 'Not Interested' }];
  }

  return filter;
}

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

  const bookings = await Booking.find(filter).sort({ createdAt: -1 }).limit(100);
  return bookings.map((item) => item.toSafeJSON());
}

async function listLeads(query = {}) {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 25));
  const skip = (page - 1) * limit;

  const filter = buildLeadFilter(query);
  const { start: todayStart, end: todayEnd } = getDayBounds();

  const [
    docs,
    totalRecords,
    totalLeads,
    todayLeads,
    todayFollowUp,
    delayedFollowUp,
    fresh,
    hot,
    warm,
    cold,
    enrolled,
    cancelled,
    programs,
    locations,
    sources,
  ] = await Promise.all([
    Booking.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Booking.countDocuments(filter),
    Booking.countDocuments({}),
    Booking.countDocuments({ createdAt: { $gte: todayStart, $lt: todayEnd } }),
    Booking.countDocuments({
      nextFollowUpDate: { $gte: todayStart, $lt: todayEnd },
      leadStage: { $nin: ['Enrolled', 'Not Interested'] },
    }),
    Booking.countDocuments({
      nextFollowUpDate: { $ne: null, $lt: todayStart },
      leadStage: { $nin: ['Enrolled', 'Not Interested'] },
      status: { $ne: 'cancelled' },
    }),
    Booking.countDocuments({ leadTemperature: 'fresh' }),
    Booking.countDocuments({ leadTemperature: 'hot' }),
    Booking.countDocuments({ leadTemperature: 'warm' }),
    Booking.countDocuments({ leadTemperature: 'cold' }),
    Booking.countDocuments({
      $or: [{ leadStage: 'Enrolled' }, { status: 'confirmed' }, { status: 'completed' }],
    }),
    Booking.countDocuments({
      $or: [{ status: 'cancelled' }, { leadStage: 'Not Interested' }],
    }),
    Booking.distinct('programInterest'),
    Booking.distinct('preferredLocation'),
    Booking.distinct('source'),
  ]);

  return {
    items: docs.map((item) => item.toSafeJSON()),
    pagination: {
      page,
      limit,
      totalRecords,
      totalPages: Math.max(1, Math.ceil(totalRecords / limit)),
    },
    counts: {
      totalLeads,
      todayLeads,
      todayFollowUp,
      delayedFollowUp,
      fresh,
      hot,
      warm,
      cold,
      enrolled,
      cancelled,
    },
    filters: {
      programs: programs.filter(Boolean).sort(),
      locations: locations.filter(Boolean).sort(),
      sources: sources.filter(Boolean).sort(),
    },
  };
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

async function updateLead(bookingId, payload) {
  const booking = await Booking.findByIdAndUpdate(bookingId, payload, {
    new: true,
    runValidators: true,
  });

  if (!booking) {
    throw new ApiError(404, 'Lead enquiry not found', 'NOT_FOUND');
  }

  return booking.toSafeJSON();
}

async function addLeadFollowup(bookingId, payload, currentUser) {
  const booking = await Booking.findById(bookingId);
  if (!booking) {
    throw new ApiError(404, 'Lead enquiry not found', 'NOT_FOUND');
  }

  let parsedNextDate = null;
  if (payload.nextFollowUpDate) {
    const candidate = new Date(payload.nextFollowUpDate);
    if (!Number.isNaN(candidate.getTime())) {
      parsedNextDate = candidate;
    }
  }

  const followupEntry = {
    status: payload.status,
    remarks: payload.remarks || '',
    nextFollowUpDate: parsedNextDate,
    nextFollowUpTime: payload.nextFollowUpTime || '',
    doneByName: currentUser?.name || currentUser?.email || 'Studio Admin',
    createdAt: new Date(),
  };

  booking.followups.push(followupEntry);
  booking.nextFollowUpDate = parsedNextDate;
  if (payload.leadStage) {
    booking.leadStage = payload.leadStage;
  } else if (booking.leadStage === 'New Enquiry') {
    booking.leadStage = 'Follow-Up Pending';
  }
  if (payload.leadTemperature) {
    booking.leadTemperature = payload.leadTemperature;
  }

  await booking.save();
  return booking.toSafeJSON();
}

async function deleteLead(bookingId) {
  const booking = await Booking.findByIdAndDelete(bookingId);
  if (!booking) {
    throw new ApiError(404, 'Lead enquiry not found', 'NOT_FOUND');
  }
  return { id: String(booking._id) };
}

function csvEscape(value) {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

async function exportLeadsCsv(query = {}) {
  const filter = buildLeadFilter(query);
  const docs = await Booking.find(filter).sort({ createdAt: -1 }).limit(5000);

  const headers = [
    'Full Name',
    'Email',
    'Phone',
    'Program Interest',
    'Preferred Location',
    'Preferred Timing',
    'Source',
    'Temperature',
    'Stage',
    'Booking Status',
    'Follow-ups Count',
    'Next Follow-up Date',
    'Query',
    'Internal Notes',
    'Created At',
  ];

  const rows = docs.map((doc) => [
    doc.fullName,
    doc.email,
    doc.phone,
    doc.programInterest,
    doc.preferredLocation,
    doc.preferredTiming,
    doc.source || 'booking_modal',
    doc.leadTemperature || 'fresh',
    doc.leadStage || 'New Enquiry',
    doc.status,
    (doc.followups || []).length,
    doc.nextFollowUpDate ? new Date(doc.nextFollowUpDate).toISOString().slice(0, 10) : '',
    doc.query,
    doc.notes,
    doc.createdAt ? new Date(doc.createdAt).toISOString() : '',
  ]);

  return [headers, ...rows].map((row) => row.map(csvEscape).join(',')).join('\r\n');
}

async function getFormOptions() {
  let config = await BookingConfig.findOne({ key: 'enquiry_form_options' }).lean();
  if (!config) {
    config = await BookingConfig.create({
      key: 'enquiry_form_options',
      programOptions: DEFAULT_PROGRAM_OPTIONS,
      locationOptions: DEFAULT_LOCATION_OPTIONS,
    });
  }
  return {
    programOptions:
      config.programOptions?.length ? config.programOptions : DEFAULT_PROGRAM_OPTIONS,
    locationOptions:
      config.locationOptions?.length ? config.locationOptions : DEFAULT_LOCATION_OPTIONS,
  };
}

async function updateFormOptions(payload) {
  const updated = await BookingConfig.findOneAndUpdate(
    { key: 'enquiry_form_options' },
    {
      $set: {
        programOptions: payload.programOptions,
        locationOptions: payload.locationOptions,
      },
    },
    { new: true, upsert: true, runValidators: true }
  ).lean();

  return {
    programOptions: updated.programOptions,
    locationOptions: updated.locationOptions,
  };
}

module.exports = {
  createBooking,
  listBookings,
  listLeads,
  updateBookingStatus,
  updateLead,
  addLeadFollowup,
  deleteLead,
  exportLeadsCsv,
  getFormOptions,
  updateFormOptions,
};
