const mongoose = require('mongoose');
const ApiError = require('../../utils/ApiError');
const { ROLES } = require('../../constants/roles');
const Media = require('../media/media.model');
const { serializeMedia } = require('../media/media.service');
const Blog = require('./blog.model');
const BlogCategory = require('./blogCategory.model');

const DEFAULT_YOGA_CATEGORIES = [
  'Hatha & Alignment',
  'Pranayama & Breathwork',
  'Meditation & Mindfulness',
  'Mobility & Posture',
  'Yoga Philosophy',
  'Teacher Training',
  'Retreat Stories',
  'Ayurveda & Lifestyle',
];

function slugifyText(input = '') {
  const base = String(input)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return base || `yoga-article-${Date.now()}`;
}

function stripHtml(html = '') {
  return String(html).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

function computeReadingMinutes(html = '') {
  const words = stripHtml(html).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

function buildExcerpt(content = '', providedExcerpt = '') {
  if (providedExcerpt && providedExcerpt.trim()) return providedExcerpt.trim();
  const plain = stripHtml(content);
  if (plain.length <= 185) return plain;
  return `${plain.slice(0, 182).trimEnd()}...`;
}

function normalizeStatus(status) {
  if (!status) return 'draft';
  if (status === 'published' || status === 'publish' || status === 'active') return 'publish';
  if (status === 'pending' || status === 'pending_review') return 'pending';
  if (status === 'trash') return 'trash';
  return 'draft';
}

function serializeBlog(doc) {
  if (!doc) return null;
  const plain = typeof doc.toObject === 'function' ? doc.toObject() : doc;
  const authorObj =
    plain.author && typeof plain.author === 'object' && plain.author.name
      ? {
          id: String(plain.author._id || plain.author.id),
          name: plain.author.name,
          email: plain.author.email || '',
          role: plain.author.role || 'admin',
          avatar: plain.author.avatar || '',
        }
      : {
          id: null,
          name: 'Acharya Tejendra',
          email: '',
          role: 'instructor',
          avatar: '',
        };

  const featuredMedia =
    plain.featuredMedia && typeof plain.featuredMedia === 'object' && plain.featuredMedia.file
      ? serializeMedia(plain.featuredMedia)
      : null;

  return {
    id: String(plain._id || plain.id),
    title: plain.title,
    slug: plain.slug,
    excerpt: plain.excerpt || buildExcerpt(plain.content),
    content: plain.content || '',
    status: normalizeStatus(plain.status),
    author: authorObj,
    featuredMedia,
    categories: Array.isArray(plain.categories) ? plain.categories : [],
    tags: Array.isArray(plain.tags) ? plain.tags : [],
    featured: Boolean(plain.featured),
    views: Number(plain.views) || 0,
    yogaDetails: {
      practiceLevel: plain.yogaDetails?.practiceLevel || 'All Levels',
      yogaStyle: plain.yogaDetails?.yogaStyle || 'Hatha Yoga',
      durationMinutes: Number(plain.yogaDetails?.durationMinutes) || 20,
      readingTimeMinutes:
        Number(plain.yogaDetails?.readingTimeMinutes) || computeReadingMinutes(plain.content),
      bestTimeToPractice:
        plain.yogaDetails?.bestTimeToPractice || 'Early Morning · Empty Stomach',
      sanskritTerm: plain.yogaDetails?.sanskritTerm || '',
      targetFocus: Array.isArray(plain.yogaDetails?.targetFocus)
        ? plain.yogaDetails.targetFocus
        : [],
      propsRequired: Array.isArray(plain.yogaDetails?.propsRequired)
        ? plain.yogaDetails.propsRequired
        : ['Yoga Mat'],
      benefits: Array.isArray(plain.yogaDetails?.benefits) ? plain.yogaDetails.benefits : [],
      precautions: plain.yogaDetails?.precautions || '',
    },
    faqs: Array.isArray(plain.faqs) ? plain.faqs : [],
    metadata: {
      metaTitle: plain.metadata?.metaTitle || plain.title || '',
      metaKeywords: plain.metadata?.metaKeywords || '',
      metaDescription: plain.metadata?.metaDescription || plain.excerpt || '',
      canonicalUrl: plain.metadata?.canonicalUrl || '',
      allowIndexing: plain.metadata?.allowIndexing !== false,
    },
    publishedAt: plain.publishedAt || plain.createdAt,
    createdAt: plain.createdAt,
    updatedAt: plain.updatedAt,
  };
}

async function generateUniqueSlug(desiredSlugOrTitle, excludeId = null) {
  const baseSlug = slugifyText(desiredSlugOrTitle);
  let candidate = baseSlug;
  let counter = 2;

  while (true) {
    const query = { slug: candidate };
    if (excludeId && mongoose.Types.ObjectId.isValid(excludeId)) {
      query._id = { $ne: excludeId };
    }
    const exists = await Blog.exists(query);
    if (!exists) return candidate;
    candidate = `${baseSlug}-${counter}`;
    counter += 1;
  }
}

async function ensureDefaultCategories() {
  const count = await BlogCategory.countDocuments({});
  if (count > 0) return;

  await BlogCategory.insertMany(
    DEFAULT_YOGA_CATEGORIES.map((name, idx) => ({
      name,
      slug: slugifyText(name),
      order: idx,
    }))
  );
}

async function listCategories(search = '') {
  await ensureDefaultCategories();
  const filter = search.trim()
    ? { name: { $regex: search.trim(), $options: 'i' } }
    : {};
  const docs = await BlogCategory.find(filter).sort({ order: 1, name: 1 }).lean();
  return docs.map((c) => ({
    id: String(c._id),
    name: c.name,
    slug: c.slug,
    description: c.description || '',
  }));
}

async function createCategory(payload) {
  const name = String(payload.name || '').trim();
  const slug = slugifyText(name);
  const existing = await BlogCategory.findOne({ $or: [{ slug }, { name }] });
  if (existing) {
    return {
      id: String(existing._id),
      name: existing.name,
      slug: existing.slug,
      description: existing.description || '',
    };
  }
  const cat = await BlogCategory.create({
    name,
    slug,
    description: payload.description || '',
  });
  return {
    id: String(cat._id),
    name: cat.name,
    slug: cat.slug,
    description: cat.description || '',
  };
}

async function resolveFeaturedMediaId(featuredMediaId) {
  if (!featuredMediaId) return null;
  if (!mongoose.Types.ObjectId.isValid(featuredMediaId)) {
    throw new ApiError(400, 'Invalid featured media reference ID.', 'INVALID_MEDIA_REF');
  }
  const exists = await Media.exists({ _id: featuredMediaId });
  if (!exists) {
    throw new ApiError(404, 'Referenced media asset not found in gallery.', 'MEDIA_NOT_FOUND');
  }
  return featuredMediaId;
}

async function listBlogs(query = {}, viewer = null) {
  const isStaff =
    viewer && (viewer.role === ROLES.ADMIN || viewer.role === ROLES.INSTRUCTOR);

  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(query.limit) || 12));
  const skip = (page - 1) * limit;
  const search = String(query.search || '').trim();
  const category = String(query.category || '').trim();
  const level = String(query.level || '').trim();
  const featuredOnly = query.featured === 'true' || query.featured === true;

  const filter = {};
  const requestedStatus = String(query.status || 'all').trim().toLowerCase();

  if (!isStaff) {
    filter.status = 'publish';
  } else if (requestedStatus === 'all') {
    filter.status = { $ne: 'trash' };
  } else {
    filter.status = normalizeStatus(requestedStatus);
  }

  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { excerpt: { $regex: search, $options: 'i' } },
      { tags: { $elemMatch: { $regex: search, $options: 'i' } } },
      { 'yogaDetails.yogaStyle': { $regex: search, $options: 'i' } },
      { 'yogaDetails.sanskritTerm': { $regex: search, $options: 'i' } },
    ];
  }

  if (category && category !== 'all') {
    filter.categories = category;
  }

  if (level && level !== 'All Levels' && level !== 'all') {
    filter['yogaDetails.practiceLevel'] = level;
  }

  if (featuredOnly) {
    filter.featured = true;
  }

  const sortOrder = { featured: -1, publishedAt: -1, createdAt: -1 };

  const [docs, total, categories, countsAgg] = await Promise.all([
    Blog.find(filter)
      .populate('author', 'name email role avatar')
      .populate('featuredMedia')
      .sort(sortOrder)
      .skip(skip)
      .limit(limit)
      .lean(),
    Blog.countDocuments(filter),
    listCategories(),
    isStaff
      ? Blog.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }])
      : Promise.resolve([]),
  ]);

  const statusCounts = {
    all: 0,
    draft: 0,
    published: 0,
    pending: 0,
    trash: 0,
  };

  for (const row of countsAgg) {
    if (row._id === 'publish') statusCounts.published = row.count;
    else if (row._id === 'draft') statusCounts.draft = row.count;
    else if (row._id === 'pending') statusCounts.pending = row.count;
    else if (row._id === 'trash') statusCounts.trash = row.count;
  }
  statusCounts.all = statusCounts.published + statusCounts.draft + statusCounts.pending;

  const pages = Math.max(1, Math.ceil(total / limit));

  return {
    blogs: docs.map(serializeBlog),
    total,
    page,
    pages,
    hasMore: page < pages,
    statusCounts,
    categories,
  };
}

async function getBlogBySlugOrId(slugOrId, { viewer = null, trackView = false } = {}) {
  const isStaff =
    viewer && (viewer.role === ROLES.ADMIN || viewer.role === ROLES.INSTRUCTOR);

  const isId = mongoose.Types.ObjectId.isValid(slugOrId);
  const query = isId
    ? { $or: [{ _id: slugOrId }, { slug: String(slugOrId).toLowerCase() }] }
    : { slug: String(slugOrId).toLowerCase() };

  const blogDoc = await Blog.findOne(query)
    .populate('author', 'name email role avatar')
    .populate('featuredMedia');

  if (!blogDoc) {
    throw new ApiError(404, 'Yoga journal article not found.', 'BLOG_NOT_FOUND');
  }

  if (blogDoc.status !== 'publish' && !isStaff) {
    throw new ApiError(404, 'Yoga journal article not found.', 'BLOG_NOT_FOUND');
  }

  if (trackView && blogDoc.status === 'publish') {
    await Blog.updateOne({ _id: blogDoc._id }, { $inc: { views: 1 } });
    blogDoc.views = (blogDoc.views || 0) + 1;
  }

  const categoryFilter =
    Array.isArray(blogDoc.categories) && blogDoc.categories.length > 0
      ? { categories: { $in: blogDoc.categories } }
      : {};

  let relatedDocs = await Blog.find({
    _id: { $ne: blogDoc._id },
    status: 'publish',
    ...categoryFilter,
  })
    .populate('author', 'name email role avatar')
    .populate('featuredMedia')
    .sort({ featured: -1, publishedAt: -1, createdAt: -1 })
    .limit(5)
    .lean();

  if (relatedDocs.length < 5) {
    const pickedIds = [blogDoc._id, ...relatedDocs.map((d) => d._id)];
    const fallbackDocs = await Blog.find({
      _id: { $nin: pickedIds },
      status: 'publish',
    })
      .populate('author', 'name email role avatar')
      .populate('featuredMedia')
      .sort({ featured: -1, publishedAt: -1, createdAt: -1 })
      .limit(5 - relatedDocs.length)
      .lean();
    relatedDocs = [...relatedDocs, ...fallbackDocs];
  }

  return {
    blog: serializeBlog(blogDoc),
    relatedBlogs: relatedDocs.map(serializeBlog),
  };
}

async function createBlog(payload, user) {
  const status =
    user.role === ROLES.INSTRUCTOR && normalizeStatus(payload.status) === 'publish'
      ? 'publish'
      : normalizeStatus(payload.status);

  const slug = await generateUniqueSlug(payload.slug || payload.title);
  const mediaId = await resolveFeaturedMediaId(payload.featuredMedia);

  const excerpt = buildExcerpt(
    payload.content,
    payload.excerpt || payload.metadata?.metaDescription
  );
  const readingTimeMinutes =
    payload.yogaDetails?.readingTimeMinutes || computeReadingMinutes(payload.content);

  const categories =
    Array.isArray(payload.categories) && payload.categories.length > 0
      ? payload.categories
      : ['Hatha & Alignment'];

  // Ensure any new category names also exist in BlogCategory collection
  for (const name of categories) {
    await createCategory({ name });
  }

  const blog = await Blog.create({
    title: payload.title.trim(),
    slug,
    excerpt,
    content: payload.content,
    status,
    author: user._id,
    featuredMedia: mediaId,
    categories,
    tags: Array.isArray(payload.tags) ? payload.tags : [],
    featured: Boolean(payload.featured),
    yogaDetails: {
      practiceLevel: payload.yogaDetails?.practiceLevel || 'All Levels',
      yogaStyle: payload.yogaDetails?.yogaStyle || 'Hatha Yoga',
      durationMinutes: payload.yogaDetails?.durationMinutes || 20,
      readingTimeMinutes,
      bestTimeToPractice:
        payload.yogaDetails?.bestTimeToPractice || 'Early Morning · Empty Stomach',
      sanskritTerm: payload.yogaDetails?.sanskritTerm || '',
      targetFocus: payload.yogaDetails?.targetFocus || [],
      propsRequired: payload.yogaDetails?.propsRequired || ['Yoga Mat'],
      benefits: payload.yogaDetails?.benefits || [],
      precautions: payload.yogaDetails?.precautions || '',
    },
    faqs: Array.isArray(payload.faqs)
      ? payload.faqs.filter((f) => f.question?.trim() || f.answer?.trim())
      : [],
    metadata: {
      metaTitle: payload.metadata?.metaTitle || payload.title.trim(),
      metaKeywords: payload.metadata?.metaKeywords || '',
      metaDescription: payload.metadata?.metaDescription || excerpt,
      canonicalUrl: payload.metadata?.canonicalUrl || '',
      allowIndexing: payload.metadata?.allowIndexing !== false,
    },
    publishedAt: status === 'publish' ? new Date() : null,
  });

  await blog.populate('author', 'name email role avatar');
  await blog.populate('featuredMedia');
  return serializeBlog(blog);
}

async function updateBlog(idOrSlug, payload) {
  const isId = mongoose.Types.ObjectId.isValid(idOrSlug);
  const existing = await Blog.findOne(
    isId
      ? { $or: [{ _id: idOrSlug }, { slug: String(idOrSlug).toLowerCase() }] }
      : { slug: String(idOrSlug).toLowerCase() }
  );

  if (!existing) {
    throw new ApiError(404, 'Blog post not found.', 'BLOG_NOT_FOUND');
  }

  const updateFields = {};

  if (typeof payload.title === 'string') {
    updateFields.title = payload.title.trim();
  }

  if (typeof payload.slug === 'string' && payload.slug.trim()) {
    updateFields.slug = await generateUniqueSlug(payload.slug.trim(), existing._id);
  } else if (payload.title && !existing.slug) {
    updateFields.slug = await generateUniqueSlug(payload.title, existing._id);
  }

  if (typeof payload.content === 'string') {
    updateFields.content = payload.content;
    updateFields['yogaDetails.readingTimeMinutes'] =
      payload.yogaDetails?.readingTimeMinutes || computeReadingMinutes(payload.content);
  }

  if (typeof payload.excerpt === 'string' || typeof payload.metadata?.metaDescription === 'string') {
    const preferredSummary =
      typeof payload.excerpt === 'string' && payload.excerpt.trim()
        ? payload.excerpt
        : payload.metadata?.metaDescription || existing.excerpt;
    updateFields.excerpt = buildExcerpt(
      payload.content || existing.content,
      preferredSummary
    );
  }

  if (payload.status !== undefined) {
    const normalized = normalizeStatus(payload.status);
    updateFields.status = normalized;
    if (normalized === 'publish' && !existing.publishedAt) {
      updateFields.publishedAt = new Date();
    }
  }

  if (payload.featuredMedia !== undefined) {
    updateFields.featuredMedia = await resolveFeaturedMediaId(payload.featuredMedia);
  }

  if (Array.isArray(payload.categories) && payload.categories.length > 0) {
    updateFields.categories = payload.categories;
    for (const name of payload.categories) {
      await createCategory({ name });
    }
  }

  if (Array.isArray(payload.tags)) {
    updateFields.tags = payload.tags;
  }

  if (typeof payload.featured === 'boolean') {
    updateFields.featured = payload.featured;
  }

  if (payload.yogaDetails) {
    for (const [k, v] of Object.entries(payload.yogaDetails)) {
      if (v !== undefined) {
        updateFields[`yogaDetails.${k}`] = v;
      }
    }
  }

  if (Array.isArray(payload.faqs)) {
    updateFields.faqs = payload.faqs.filter((f) => f.question?.trim() || f.answer?.trim());
  }

  if (payload.metadata) {
    for (const [k, v] of Object.entries(payload.metadata)) {
      if (v !== undefined) {
        updateFields[`metadata.${k}`] = v;
      }
    }
  }

  const updated = await Blog.findByIdAndUpdate(
    existing._id,
    { $set: updateFields },
    { new: true, runValidators: true }
  )
    .populate('author', 'name email role avatar')
    .populate('featuredMedia');

  return serializeBlog(updated);
}

async function deleteBlog(id, { permanent = false } = {}) {
  const existing = await Blog.findById(id);
  if (!existing) {
    throw new ApiError(404, 'Blog post not found.', 'BLOG_NOT_FOUND');
  }

  if (permanent || existing.status === 'trash') {
    await Blog.deleteOne({ _id: existing._id });
    return { deletedId: String(existing._id), permanent: true };
  }

  existing.status = 'trash';
  await existing.save();
  return { deletedId: String(existing._id), permanent: false };
}

module.exports = {
  DEFAULT_YOGA_CATEGORIES,
  serializeBlog,
  listBlogs,
  listCategories,
  createCategory,
  getBlogBySlugOrId,
  createBlog,
  updateBlog,
  deleteBlog,
};

