const mongoose = require('mongoose');

const DEFAULT_PROGRAM_OPTIONS = [
  { value: '1-on-1 Free Trial', label: '1-on-1 Trial', hint: 'Personal intro session' },
  { value: 'Live Group Classes', label: 'Live Group', hint: 'Small weekly cohorts' },
  { value: 'Ashtanga Vinyasa YTTC', label: 'Ashtanga YTTC', hint: 'Teacher certification' },
  { value: '200 Hour Teacher Training', label: '200-Hr YTTC', hint: 'RYT-200 foundation' },
  { value: 'Beginner Yoga Journey', label: 'Beginner Yoga', hint: 'Guided first steps' },
  { value: 'VedantYogkulam Retreats', label: 'Retreats', hint: 'Himalayan immersions' },
];

const DEFAULT_LOCATION_OPTIONS = [
  { value: 'Live Online', label: 'Live Online', hint: 'Worldwide via Zoom' },
  { value: 'Rishikesh, India', label: 'Rishikesh, India', hint: 'Chandreswar Nagar campus' },
  { value: 'Hybrid Program', label: 'Hybrid Program', hint: 'Online + Rishikesh' },
];

const optionItemSchema = new mongoose.Schema(
  {
    value: { type: String, required: true, trim: true, maxlength: 120 },
    label: { type: String, required: true, trim: true, maxlength: 80 },
    hint: { type: String, trim: true, default: '', maxlength: 120 },
  },
  { _id: false }
);

const bookingConfigSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      default: 'enquiry_form_options',
    },
    programOptions: {
      type: [optionItemSchema],
      default: () => DEFAULT_PROGRAM_OPTIONS,
    },
    locationOptions: {
      type: [optionItemSchema],
      default: () => DEFAULT_LOCATION_OPTIONS,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

const BookingConfig =
  mongoose.models.BookingConfig || mongoose.model('BookingConfig', bookingConfigSchema);

module.exports = {
  BookingConfig,
  DEFAULT_PROGRAM_OPTIONS,
  DEFAULT_LOCATION_OPTIONS,
};

