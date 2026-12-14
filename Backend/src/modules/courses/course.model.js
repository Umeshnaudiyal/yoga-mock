const mongoose = require('mongoose');

const PACK_CATEGORIES = [
  'monthly',
  'three-month',
  'workshop-3d',
  'workshop-5d',
  'workshop-7d',
];

const COURSE_LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'All Levels'];

const curriculumItemSchema = new mongoose.Schema(
  {
    step: { type: String, trim: true, maxlength: 80, default: '' },
    title: { type: String, trim: true, maxlength: 160, default: '' },
    details: { type: String, trim: true, maxlength: 500, default: '' },
  },
  { _id: false }
);

const courseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 180,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: 200,
    },
    subtitle: {
      type: String,
      trim: true,
      maxlength: 220,
      default: '',
    },
    summary: {
      type: String,
      trim: true,
      maxlength: 420,
      default: '',
    },
    description: {
      type: String,
      trim: true,
      maxlength: 25000,
      default: '',
    },
    packCategory: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: 80,
      default: 'monthly',
      index: true,
    },
    level: {
      type: String,
      enum: COURSE_LEVELS,
      default: 'All Levels',
    },
    format: {
      type: String,
      trim: true,
      maxlength: 120,
      default: 'Live Online Cohort · Zoom + Replay',
    },
    durationLabel: {
      type: String,
      trim: true,
      maxlength: 120,
      default: '1 Month · 24 Live Sessions',
    },
    scheduleLabel: {
      type: String,
      trim: true,
      maxlength: 140,
      default: 'Mon – Sat · Morning & Evening IST',
    },
    currency: {
      type: String,
      enum: ['INR', 'USD'],
      default: 'INR',
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    originalPrice: {
      type: Number,
      default: 0,
      min: 0,
    },
    thumbnail: {
      type: String,
      trim: true,
      maxlength: 600,
      default: '/images/hero-ritesh.webp',
    },
    instructorName: {
      type: String,
      trim: true,
      maxlength: 100,
      default: 'Acharya Tejendra',
    },
    highlights: {
      type: [String],
      default: [],
    },
    curriculum: {
      type: [curriculumItemSchema],
      default: [],
    },
    isTrending: {
      type: Boolean,
      default: false,
      index: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    showPriceDropAnimation: {
      type: Boolean,
      default: false,
    },
    offerBadgeText: {
      type: String,
      trim: true,
      maxlength: 120,
      default: "Now or Never · Don't Miss This Cohort",
    },
    status: {
      type: String,
      enum: ['published', 'draft'],
      default: 'published',
      index: true,
    },
    sortOrder: {
      type: Number,
      default: 0,
    },
    seoTitle: {
      type: String,
      trim: true,
      maxlength: 180,
      default: '',
    },
    seoDescription: {
      type: String,
      trim: true,
      maxlength: 340,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

courseSchema.index({ status: 1, packCategory: 1, sortOrder: 1, createdAt: -1 });

module.exports = {
  Course: mongoose.model('Course', courseSchema),
  PACK_CATEGORIES,
  COURSE_LEVELS,
};

