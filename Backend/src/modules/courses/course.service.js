const ApiError = require('../../utils/ApiError');
const { Course } = require('./course.model');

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
    instructorName: obj.instructorName || 'Acharya Ritesh',
    highlights: Array.isArray(obj.highlights) ? obj.highlights : [],
    curriculum: Array.isArray(obj.curriculum) ? obj.curriculum : [],
    isTrending: Boolean(obj.isTrending),
    isFeatured: Boolean(obj.isFeatured),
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
};

