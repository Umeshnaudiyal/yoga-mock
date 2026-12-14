const ApiError = require('../../utils/ApiError');
const { Course } = require('./course.model');
const CoursePack = require('./coursePack.model');

const DEFAULT_PACKS = [
  { name: 'Monthly Pack', slug: 'monthly', shortLabel: 'Monthly', order: 1 },
  { name: '3 Months Paid', slug: 'three-month', shortLabel: '3 Months Paid', order: 2 },
  { name: '3 Days Workshop', slug: 'workshop-3d', shortLabel: '3 Days Workshop', order: 3 },
  { name: '5 Days Workshop', slug: 'workshop-5d', shortLabel: '5 Days Workshop', order: 4 },
  { name: '7 Days Workshop', slug: 'workshop-7d', shortLabel: '7 Days Workshop', order: 5 },
];

async function ensureDefaultPacks() {
  const count = await CoursePack.countDocuments({});
  if (count === 0) {
    await CoursePack.insertMany(DEFAULT_PACKS);
  }
}

async function listCoursePacks() {
  await ensureDefaultPacks();
  const docs = await CoursePack.find({}).sort({ order: 1, createdAt: 1 }).lean();
  return docs.map((doc) => ({
    id: String(doc._id),
    name: doc.name,
    slug: doc.slug,
    shortLabel: doc.shortLabel || doc.name,
    order: Number(doc.order || 0),
  }));
}

async function createCoursePack({ name, shortLabel }) {
  await ensureDefaultPacks();
  const cleanName = String(name || '').trim();
  if (!cleanName) {
    throw new ApiError(400, 'Pack name is required', 'INVALID_PACK_NAME');
  }

  const slug = slugifyCourse(cleanName);
  const existing = await CoursePack.findOne({ $or: [{ slug }, { name: cleanName }] }).lean();
  if (existing) {
    const allPacks = await listCoursePacks();
    return {
      pack: {
        id: String(existing._id),
        name: existing.name,
        slug: existing.slug,
        shortLabel: existing.shortLabel || existing.name,
        order: Number(existing.order || 0),
      },
      packs: allPacks,
    };
  }

  const total = await CoursePack.countDocuments({});
  const created = await CoursePack.create({
    name: cleanName,
    slug,
    shortLabel: String(shortLabel || '').trim() || cleanName,
    order: total + 1,
  });

  const allPacks = await listCoursePacks();
  return {
    pack: {
      id: String(created._id),
      name: created.name,
      slug: created.slug,
      shortLabel: created.shortLabel || created.name,
      order: Number(created.order || 0),
    },
    packs: allPacks,
  };
}

function slugifyCourse(value) {
  return (
    String(value || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 120) || `yoga-course-${Date.now()}`
  );
}

async function ensureUniqueSlug(desired, excludeId = null) {
  const base = slugifyCourse(desired);
  let candidate = base;
  let suffix = 2;

  // eslint-disable-next-line no-constant-condition
  while (true) {
    const query = { slug: candidate };
    if (excludeId) query._id = { $ne: excludeId };
    const exists = await Course.exists(query);
    if (!exists) return candidate;
    candidate = `${base}-${suffix}`;
    suffix += 1;
  }
}

function serializeCourse(doc) {
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : doc;
  const price = Number(obj.price || 0);
  const originalPrice = Number(obj.originalPrice || 0);
  const discountPercent =
    originalPrice > price && originalPrice > 0
      ? Math.round(((originalPrice - price) / originalPrice) * 100)
      : 0;

  return {
    id: String(obj._id),
    title: obj.title,
    slug: obj.slug,
    subtitle: obj.subtitle || '',
    summary: obj.summary || '',
    description: obj.description || '',
    packCategory: obj.packCategory || 'monthly',
    level: obj.level || 'All Levels',
    format: obj.format || '',
    durationLabel: obj.durationLabel || '',
    scheduleLabel: obj.scheduleLabel || '',
    currency: obj.currency || 'INR',
    price,
    originalPrice,
    discountPercent,
    thumbnail: obj.thumbnail || '/images/hero-ritesh.webp',
    instructorName: obj.instructorName || 'Acharya Tejendra',
    highlights: Array.isArray(obj.highlights) ? obj.highlights : [],
    curriculum: Array.isArray(obj.curriculum) ? obj.curriculum : [],
    isTrending: Boolean(obj.isTrending),
    isFeatured: Boolean(obj.isFeatured),
    showPriceDropAnimation: Boolean(obj.showPriceDropAnimation),
    offerBadgeText:
      typeof obj.offerBadgeText === 'string'
        ? obj.offerBadgeText
        : "Now or Never · Don't Miss This Cohort",
    status: obj.status || 'published',
    sortOrder: Number(obj.sortOrder || 0),
    seoTitle: obj.seoTitle || '',
    seoDescription: obj.seoDescription || '',
    createdAt: obj.createdAt ? new Date(obj.createdAt).toISOString() : '',
    updatedAt: obj.updatedAt ? new Date(obj.updatedAt).toISOString() : '',
  };
}

async function listCourses(filters = {}, includeDrafts = false) {
  const query = {};
  if (!includeDrafts) {
    query.status = 'published';
  } else if (filters.status && filters.status !== 'all') {
    query.status = filters.status;
  }

  if (filters.pack && filters.pack !== 'all') {
    query.packCategory = filters.pack;
  }

  if (filters.trending === 'true') {
    query.isTrending = true;
  }

  if (filters.search) {
    const rx = new RegExp(String(filters.search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    query.$or = [{ title: rx }, { subtitle: rx }, { summary: rx }, { description: rx }];
  }

  const courses = await Course.find(query).sort({ isTrending: -1, sortOrder: 1, createdAt: -1 }).lean();
  return courses.map(serializeCourse);
}

async function getCourseBySlug(slug, includeDrafts = false) {
  const query = { slug: String(slug || '').trim().toLowerCase() };
  if (!includeDrafts) query.status = 'published';
  const course = await Course.findOne(query).lean();
  if (!course) {
    throw new ApiError(404, 'Online course not found', 'COURSE_NOT_FOUND');
  }
  return serializeCourse(course);
}

async function createCourse(payload) {
  const slug = await ensureUniqueSlug(payload.slug || payload.title);
  const created = await Course.create({
    ...payload,
    slug,
  });
  return serializeCourse(created);
}

async function updateCourse(id, payload) {
  const existing = await Course.findById(id);
  if (!existing) {
    throw new ApiError(404, 'Course not found', 'COURSE_NOT_FOUND');
  }

  const nextSlug =
    payload.slug || payload.title
      ? await ensureUniqueSlug(payload.slug || payload.title, existing._id)
      : existing.slug;

  Object.assign(existing, {
    ...payload,
    slug: nextSlug,
  });
  await existing.save();
  return serializeCourse(existing);
}

async function deleteCourse(id) {
  const deleted = await Course.findByIdAndDelete(id);
  if (!deleted) {
    throw new ApiError(404, 'Course not found', 'COURSE_NOT_FOUND');
  }
  return { id: String(deleted._id) };
}

module.exports = {
  listCourses,
  getCourseBySlug,
  createCourse,
  updateCourse,
  deleteCourse,
  listCoursePacks,
  createCoursePack,
};

