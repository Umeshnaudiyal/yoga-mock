const mongoose = require('mongoose');

const bannerSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
    },
    subtitle: {
      type: String,
      trim: true,
      maxlength: 360,
      default: '',
    },
    badgeText: {
      type: String,
      trim: true,
      maxlength: 80,
      default: 'LIMITED TIME OFFER',
    },
    mediaUrl: {
      type: String,
      required: true,
      trim: true,
      maxlength: 600,
    },
    mobileMediaUrl: {
      type: String,
      trim: true,
      maxlength: 600,
      default: '',
    },
    ctaLabel: {
      type: String,
      trim: true,
      maxlength: 60,
      default: 'Claim Offer Now',
    },
    ctaLink: {
      type: String,
      trim: true,
      maxlength: 300,
      default: '/online-courses',
    },
    linkedCourseSlug: {
      type: String,
      trim: true,
      maxlength: 200,
      default: '',
    },
    priceLabel: {
      type: String,
      trim: true,
      maxlength: 40,
      default: '',
    },
    originalPriceLabel: {
      type: String,
      trim: true,
      maxlength: 40,
      default: '',
    },
    showCountdown: {
      type: Boolean,
      default: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    sortOrder: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('PromoBanner', bannerSchema);

