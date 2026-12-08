const mongoose = require('mongoose');

const faqItemSchema = new mongoose.Schema(
  {
    question: { type: String, trim: true, default: '' },
    answer: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const blogSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Blog post title is required.'],
      trim: true,
      minlength: [3, 'Blog title must be at least 3 characters long.'],
      maxlength: [220, 'Blog title cannot exceed 220 characters.'],
    },
    slug: {
      type: String,
      required: [true, 'Slug is required.'],
      trim: true,
      lowercase: true,
      unique: true,
      index: true,
    },
    excerpt: {
      type: String,
      trim: true,
      default: '',
      maxlength: [500, 'Excerpt cannot exceed 500 characters.'],
    },
    content: {
      type: String,
      required: [true, 'Article content is required.'],
    },
    status: {
      type: String,
      enum: ['publish', 'draft', 'pending', 'trash'],
      default: 'draft',
      index: true,
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    featuredMedia: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Media',
      default: null,
    },
    categories: {
      type: [String],
      default: ['Hatha & Alignment'],
      index: true,
    },
    tags: {
      type: [String],
      default: [],
    },
    featured: {
      type: Boolean,
      default: false,
      index: true,
    },
    views: {
      type: Number,
      default: 0,
      min: 0,
    },
    yogaDetails: {
      practiceLevel: {
        type: String,
        enum: ['All Levels', 'Beginner', 'Intermediate', 'Advanced'],
        default: 'All Levels',
      },
      yogaStyle: {
        type: String,
        trim: true,
        default: 'Hatha Yoga',
      },
      durationMinutes: {
        type: Number,
        default: 20,
        min: 1,
        max: 300,
      },
      readingTimeMinutes: {
        type: Number,
        default: 4,
        min: 1,
        max: 90,
      },
      bestTimeToPractice: {
        type: String,
        trim: true,
        default: 'Early Morning · Empty Stomach',
      },
      sanskritTerm: {
        type: String,
        trim: true,
        default: '',
      },
      targetFocus: {
        type: [String],
        default: [],
      },
      propsRequired: {
        type: [String],
        default: ['Yoga Mat'],
      },
      benefits: {
        type: [String],
        default: [],
      },
      precautions: {
        type: String,
        trim: true,
        default: '',
      },
    },
    faqs: {
      type: [faqItemSchema],
      default: [],
    },
    metadata: {
      metaTitle: { type: String, trim: true, default: '' },
      metaKeywords: { type: String, trim: true, default: '' },
      metaDescription: { type: String, trim: true, default: '' },
      canonicalUrl: { type: String, trim: true, default: '' },
      allowIndexing: { type: Boolean, default: true },
    },
    publishedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

blogSchema.index({ status: 1, featured: -1, createdAt: -1 });
blogSchema.index({ categories: 1, status: 1 });
blogSchema.index({ title: 'text', excerpt: 'text', content: 'text', tags: 'text' });

const Blog = mongoose.models.Blog || mongoose.model('Blog', blogSchema);

module.exports = Blog;

