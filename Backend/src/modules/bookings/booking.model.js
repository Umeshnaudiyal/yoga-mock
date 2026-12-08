const mongoose = require('mongoose');

const BOOKING_STATUSES = Object.freeze(['pending', 'confirmed', 'completed', 'cancelled']);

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
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

const Booking = mongoose.models.Booking || mongoose.model('Booking', bookingSchema);

module.exports = {
  Booking,
  BOOKING_STATUSES,
};

