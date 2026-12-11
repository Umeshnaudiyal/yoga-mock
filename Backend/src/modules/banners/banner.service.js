const ApiError = require('../../utils/ApiError');
const PromoBanner = require('./banner.model');

const DEFAULT_SEED_BANNER = {
  title: 'Join Live Hatha & Pranayama — Up to 47% Launch Price Drop',
  subtitle:
    'Lock in your live online monthly pack, 90-day transformation, or 3/5/7-day Rishikesh workshop before this batch closes.',
  badgeText: 'NOW OR NEVER · SPECIAL COHORT OFFER',
  mediaUrl: '/images/online-course-offer-desktop.gif',
  mobileMediaUrl: '/images/online-course-offer-mobile.gif',
  ctaLabel: 'Claim Offer Now',
  ctaLink: '/online-courses',
  linkedCourseSlug: 'daily-live-hatha-pranayama-monthly',
  priceLabel: '₹2,499',
  originalPriceLabel: '₹3,999',
  showCountdown: true,
  isActive: true,
  sortOrder: 1,
};

function serializeBanner(doc) {
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : doc;
  return {
    id: String(obj._id),
    title: obj.title,
    subtitle: obj.subtitle || '',
    badgeText: obj.badgeText || '',
    mediaUrl: obj.mediaUrl,
    mobileMediaUrl: obj.mobileMediaUrl || '',
    ctaLabel: obj.ctaLabel || 'Claim Offer Now',
    ctaLink: obj.ctaLink || '/online-courses',
    linkedCourseSlug: obj.linkedCourseSlug || '',
    priceLabel: obj.priceLabel || '',
    originalPriceLabel: obj.originalPriceLabel || '',
    showCountdown: obj.showCountdown !== false,
    isActive: obj.isActive !== false,
    sortOrder: Number(obj.sortOrder || 0),
    createdAt: obj.createdAt ? new Date(obj.createdAt).toISOString() : '',
    updatedAt: obj.updatedAt ? new Date(obj.updatedAt).toISOString() : '',
  };
}

async function listBanners(includeInactive = false) {
  const count = await PromoBanner.countDocuments({});
  if (count === 0) {
    await PromoBanner.create(DEFAULT_SEED_BANNER);
  } else {
    await PromoBanner.updateMany(
      { mediaUrl: '/images/strength-ganga-bg.jpg', $or: [{ mobileMediaUrl: '' }, { mobileMediaUrl: { $exists: false } }] },
      {
        $set: {
          mediaUrl: DEFAULT_SEED_BANNER.mediaUrl,
          mobileMediaUrl: DEFAULT_SEED_BANNER.mobileMediaUrl,
        },
      }
    );
  }

  const query = includeInactive ? {} : { isActive: true };
  const docs = await PromoBanner.find(query).sort({ sortOrder: 1, createdAt: -1 }).lean();
  return docs.map(serializeBanner);
}

async function createBanner(payload) {
  const created = await PromoBanner.create(payload);
  return serializeBanner(created);
}

async function updateBanner(id, payload) {
  const updated = await PromoBanner.findByIdAndUpdate(id, payload, { new: true, runValidators: true });
  if (!updated) {
    throw new ApiError(404, 'Promotional banner not found', 'BANNER_NOT_FOUND');
  }
  return serializeBanner(updated);
}

async function deleteBanner(id) {
  const deleted = await PromoBanner.findByIdAndDelete(id);
  if (!deleted) {
    throw new ApiError(404, 'Promotional banner not found', 'BANNER_NOT_FOUND');
  }
  return { id: String(deleted._id) };
}

module.exports = {
  listBanners,
  createBanner,
  updateBanner,
  deleteBanner,
};

