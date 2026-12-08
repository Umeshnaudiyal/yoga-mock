const mongoose = require('mongoose');

const blogCategorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Category name is required'],
      trim: true,
      unique: true,
      maxlength: [80, 'Category name cannot exceed 80 characters'],
    },
    slug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [260, 'Description cannot exceed 260 characters'],
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

const BlogCategory =
  mongoose.models.BlogCategory || mongoose.model('BlogCategory', blogCategorySchema);

module.exports = BlogCategory;

