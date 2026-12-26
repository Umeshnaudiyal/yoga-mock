const mongoose = require('mongoose');

const BOOKING_STATUSES = Object.freeze(['pending', 'confirmed', 'completed', 'cancelled']);
const LEAD_TEMPERATURES = Object.freeze(['fresh', 'hot', 'warm', 'cold']);
const LEAD_STAGES = Object.freeze([
  'New Enquiry',
  'In Progress',
  'Follow-Up Pending',
  'Trial Scheduled',
  'Trial Done',
  'Enrolled',
  'Not Interested',
]);

const followupSchema = new mongoose.Schema(
  {
    status: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    remarks: {
      type: String,
      trim: true,
      default: '',
      maxlength: 1000,
    },
    nextFollowUpDate: {
      type: Date,
      default: null,
    },
    nextFollowUpTime: {
      type: String,
      trim: true,
      default: '',
      maxlength: 30,
    },
    doneByName: {
      type: String,
      trim: true,
      default: 'Studio Admin',
      maxlength: 100,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const bookingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      maxlength: 100,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      lowercase: true,
      trim: true,
      index: true,
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    programInterest: {
      type: String,
      trim: true,
      default: '1-on-1 Free Trial',
    },
    preferredLocation: {
      type: String,
      trim: true,
      default: 'Live Online (Worldwide)',
    },
    preferredTiming: {
      type: String,
      trim: true,
      default: 'Morning Batch · 6:30 AM IST',
    },
    query: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: BOOKING_STATUSES,
      default: 'pending',
      index: true,
    },
    source: {
      type: String,
      trim: true,
      default: 'booking_modal',
      index: true,
    },
    leadTemperature: {
      type: String,
      enum: LEAD_TEMPERATURES,
      default: 'fresh',
      index: true,
    },
    leadStage: {
      type: String,
      enum: LEAD_STAGES,
      default: 'New Enquiry',
      index: true,
    },
    nextFollowUpDate: {
      type: Date,
      default: null,
      index: true,
    },
    notes: {
      type: String,
      trim: true,
      default: '',
      maxlength: 2000,
    },
    followups: {
      type: [followupSchema],
      default: [],
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

bookingSchema.methods.toSafeJSON = function toSafeJSON() {
  return {
    id: String(this._id),
    userId: this.user ? String(this.user) : null,
    fullName: this.fullName,
    email: this.email,
    phone: this.phone,
    programInterest: this.programInterest,
    preferredLocation: this.preferredLocation,
    preferredTiming: this.preferredTiming,
    query: this.query,
    status: this.status,
    source: this.source || 'booking_modal',
    leadTemperature: this.leadTemperature || 'fresh',
    leadStage: this.leadStage || 'New Enquiry',
    nextFollowUpDate: this.nextFollowUpDate || null,
    notes: this.notes || '',
    followups: (this.followups || []).map((item) => ({
      id: String(item._id),
      status: item.status,
      remarks: item.remarks || '',
      nextFollowUpDate: item.nextFollowUpDate || null,
      nextFollowUpTime: item.nextFollowUpTime || '',
      doneByName: item.doneByName || 'Studio Admin',
      createdAt: item.createdAt,
    })),
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

const Booking = mongoose.models.Booking || mongoose.model('Booking', bookingSchema);

module.exports = {
  Booking,
  BOOKING_STATUSES,
  LEAD_TEMPERATURES,
  LEAD_STAGES,
};

