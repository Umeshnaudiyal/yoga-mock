const mongoose = require('mongoose');

const mediaSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Media name is required'],
      trim: true,
      maxlength: [160, 'Media name cannot exceed 160 characters'],
    },
    alt: {
      type: String,
      trim: true,
      default: '',
      maxlength: [220, 'Alt text cannot exceed 220 characters'],
    },
    caption: {
      type: String,
      trim: true,
      default: '',
      maxlength: [400, 'Caption cannot exceed 400 characters'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    path: {
      type: String,
      trim: true,
      default: '/images/',
    },
    file: {
      type: String,
      required: [true, 'Media file path or URL is required'],
      trim: true,
    },
    mimeType: {
      type: String,
      trim: true,
      default: 'image/webp',
    },
    ext: {
      type: String,
      trim: true,
      default: '.webp',
    },
    sizeBytes: {
      type: Number,
      default: 0,
      min: 0,
    },
    sizeLabel: {
      type: String,
      trim: true,
      default: '0 KB',
    },
    uploader: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    showInHomeGallery: {
      type: Boolean,
      default: false,
      index: true,
    },
    galleryOrder: {
      type: Number,
      default: 0,
    },
    gallerySubtitle: {
      type: String,
      trim: true,
      default: '',
      maxlength: [160, 'Gallery subtitle cannot exceed 160 characters'],
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

mediaSchema.index({ name: 'text', alt: 'text', caption: 'text' });

const Media = mongoose.models.Media || mongoose.model('Media', mediaSchema);

module.exports = Media;

