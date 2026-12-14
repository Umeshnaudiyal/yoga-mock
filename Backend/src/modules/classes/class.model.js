const mongoose = require('mongoose');

const CLASS_CATEGORIES = ['Pilates', 'Yoga', 'Private & duet'];
const CLASS_MODES = ['online', 'offline'];
const CLASS_LEVELS = ['All Levels', 'Beginner', 'Intermediate', 'Advanced'];
const CLASS_STATUSES = ['publish', 'draft'];

const faqItemSchema = new mongoose.Schema(
  {
    question: { type: String, trim: true, maxlength: 240, default: '' },
    answer: { type: String, trim: true, maxlength: 2000, default: '' },
  },
  { _id: false }
);

const classSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: 180,
    },
    category: {
      type: String,
      enum: CLASS_CATEGORIES,
      default: 'Yoga',
      index: true,
    },
    relatedCourse: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      default: null,
      index: true,
    },
    mode: {
      type: String,
      enum: CLASS_MODES,
      default: 'online',
      index: true,
    },
    location: {
      type: String,
      trim: true,
      maxlength: 180,
      default: '',
    },
    summary: {
      type: String,
      trim: true,
      maxlength: 320,
      default: '',
    },
    description: {
      type: String,
      trim: true,
      maxlength: 25000,
      default: '',
    },
    image: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: '',
    },
    level: {
      type: String,
      enum: CLASS_LEVELS,
      default: 'All Levels',
    },
    durationMinutes: {
      type: Number,
      default: 60,
      min: 15,
      max: 240,
    },
    scheduleLabel: {
      type: String,
      trim: true,
      maxlength: 140,
      default: 'Mon – Sat · Live Online',
    },
    language: {
      type: String,
      trim: true,
      maxlength: 60,
      default: 'English',
    },
    instructorName: {
      type: String,
      trim: true,
      maxlength: 120,
      default: 'Acharya Tejendra & VedantYogkulam Faculty',
    },
    benefits: {
      type: [String],
      default: [],
    },
    faqs: {
      type: [faqItemSchema],
      default: [],
    },
    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },
    replayIncluded: {
      type: Boolean,
      default: true,
    },
    sortOrder: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: CLASS_STATUSES,
      default: 'publish',
      index: true,
    },
    seoTitle: {
      type: String,
      trim: true,
      maxlength: 160,
      default: '',
    },
    seoDescription: {
      type: String,
      trim: true,
      maxlength: 320,
      default: '',
    },
    seoKeywords: {
      type: String,
      trim: true,
      maxlength: 400,
      default: '',
    },
  },
  { timestamps: true }
);

classSchema.set('toJSON', {
  transform: (_doc, ret) => {
    ret.id = String(ret._id);
    if (ret.relatedCourse && typeof ret.relatedCourse === 'object' && ret.relatedCourse._id) {
      ret.relatedCourse = {
        id: String(ret.relatedCourse._id),
        title: ret.relatedCourse.title,
        slug: ret.relatedCourse.slug,
        packCategory: ret.relatedCourse.packCategory,
        price: ret.relatedCourse.price,
        originalPrice: ret.relatedCourse.originalPrice,
        currency: ret.relatedCourse.currency,
      };
      ret.relatedCourseId = ret.relatedCourse.id;
    } else if (ret.relatedCourse) {
      ret.relatedCourseId = String(ret.relatedCourse);
      ret.relatedCourse = null;
    } else {
      ret.relatedCourseId = null;
      ret.relatedCourse = null;
    }
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

const YogaClass = mongoose.models.YogaClass || mongoose.model('YogaClass', classSchema);

module.exports = {
  YogaClass,
  CLASS_CATEGORIES,
  CLASS_MODES,
  CLASS_LEVELS,
  CLASS_STATUSES,
};

