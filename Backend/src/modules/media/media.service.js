const fs = require('fs');
const path = require('path');
const ApiError = require('../../utils/ApiError');
const { UPLOADS_ROOT } = require('../../middlewares/upload.middleware');
const Media = require('./media.model');

function formatBytesLabel(bytes) {
  if (!bytes || bytes <= 0) return '0 KB';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

function serializeMedia(doc) {
  if (!doc) return null;
  const plain = typeof doc.toObject === 'function' ? doc.toObject() : doc;
  const uploaderObj =
    plain.uploader && typeof plain.uploader === 'object' && plain.uploader.name
      ? {
          id: String(plain.uploader._id || plain.uploader.id),
          name: plain.uploader.name,
          email: plain.uploader.email || '',
        }
      : null;

  return {
    id: String(plain._id || plain.id),
    name: plain.name || '',
    alt: plain.alt || '',
    caption: plain.caption || '',
    description: plain.description || '',
    path: plain.path || '/images/',
    file: plain.file || '',
    mimeType: plain.mimeType || 'image/webp',
    ext: plain.ext || '.webp',
    sizeBytes: plain.sizeBytes || 0,
    sizeLabel: plain.sizeLabel || formatBytesLabel(plain.sizeBytes || 0),
    uploader: uploaderObj,
    showInHomeGallery: Boolean(plain.showInHomeGallery),
    galleryOrder: Number(plain.galleryOrder) || 0,
    gallerySubtitle: plain.gallerySubtitle || '',
    createdAt: plain.createdAt,
    updatedAt: plain.updatedAt,
  };
}

function removeDiskFileIfLocal(fileUrlOrPath) {
  if (!fileUrlOrPath || typeof fileUrlOrPath !== 'string') return;
  if (!fileUrlOrPath.startsWith('/uploads/')) return;
  const relative = fileUrlOrPath.replace(/^\/uploads\/?/, '');
  const resolved = path.resolve(UPLOADS_ROOT, relative);
  if (!resolved.startsWith(UPLOADS_ROOT)) return;
  if (fs.existsSync(resolved)) {
    fs.unlinkSync(resolved);
  }
}

async function listMedia(queryParams = {}) {
  const page = Math.max(1, Number(queryParams.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(queryParams.limit) || 48));
  const skip = (page - 1) * limit;
  const search = String(queryParams.search || '').trim();
  const dateFilter = String(queryParams.date || '').trim();
  const homeGalleryOnly =
    queryParams.homeGallery === 'true' || queryParams.homeGallery === true;

  const filter = {};
  const conditions = [];

  if (homeGalleryOnly) {
    conditions.push({ showInHomeGallery: true });
  }

  if (search) {
    conditions.push({
      $or: [
        { name: { $regex: search, $options: 'i' } },
        { alt: { $regex: search, $options: 'i' } },
        { caption: { $regex: search, $options: 'i' } },
        { file: { $regex: search, $options: 'i' } },
      ],
    });
  }

  if (dateFilter && dateFilter !== 'all') {
    const slashDate = dateFilter.replace('-', '/');
    conditions.push({
      $or: [
        { path: { $regex: slashDate, $options: 'i' } },
        { file: { $regex: slashDate, $options: 'i' } },
      ],
    });
  }

  if (conditions.length > 0) {
    filter.$and = conditions;
  }

  const sortOrder = homeGalleryOnly
    ? { galleryOrder: 1, createdAt: 1, _id: 1 }
    : { createdAt: -1, _id: -1 };

  const [docs, total] = await Promise.all([
    Media.find(filter)
      .populate('uploader', 'name email')
      .sort(sortOrder)
      .skip(skip)
      .limit(limit)
      .lean(),
    Media.countDocuments(filter),
  ]);

  const pages = Math.max(1, Math.ceil(total / limit));

  return {
    items: docs.map(serializeMedia),
    total,
    page,
    pages,
    hasMore: page < pages,
  };
}

async function createMediaFromUpload(file, body = {}, user = null) {
  if (!file) {
    throw new ApiError(400, 'Please select an image file to upload.', 'MEDIA_FILE_REQUIRED');
  }

  const normalizedRel = path.relative(UPLOADS_ROOT, file.path).split(path.sep).join('/');
  const publicPath = `/uploads/${normalizedRel}`;
  const folderPath = `${path.posix.dirname(publicPath)}/`;
  const ext = path.extname(file.originalname).toLowerCase() || '.webp';
  const rawName = path.basename(file.originalname, ext).trim() || 'Yoga Studio Image';

  const showInHomeGallery =
    body.showInHomeGallery === true || body.showInHomeGallery === 'true';

  const media = await Media.create({
    name: String(body.name || rawName).trim(),
    alt: String(body.alt || rawName).trim(),
    caption: String(body.caption || '').trim(),
    description: String(body.description || '').trim(),
    path: folderPath,
    file: publicPath,
    mimeType: file.mimetype || 'image/webp',
    ext,
    sizeBytes: file.size || 0,
    sizeLabel: formatBytesLabel(file.size || 0),
    uploader: user?._id || null,
    showInHomeGallery,
    galleryOrder: Number(body.galleryOrder) || 0,
    gallerySubtitle: String(body.gallerySubtitle || '').trim(),
  });

  await media.populate('uploader', 'name email');
  return serializeMedia(media);
}

async function getMediaById(id) {
  const media = await Media.findById(id).populate('uploader', 'name email');
  if (!media) {
    throw new ApiError(404, 'Media asset not found.', 'MEDIA_NOT_FOUND');
  }
  return serializeMedia(media);
}

async function updateMediaDetails(id, updates = {}) {
  const allowed = {};
  for (const field of ['name', 'alt', 'caption', 'description', 'gallerySubtitle']) {
    if (typeof updates[field] === 'string') {
      allowed[field] = updates[field].trim();
    }
  }
  if (typeof updates.showInHomeGallery === 'boolean') {
    allowed.showInHomeGallery = updates.showInHomeGallery;
  }
  if (updates.galleryOrder !== undefined && !Number.isNaN(Number(updates.galleryOrder))) {
    allowed.galleryOrder = Number(updates.galleryOrder);
  }

  const media = await Media.findByIdAndUpdate(
    id,
    { $set: allowed },
    { new: true, runValidators: true }
  ).populate('uploader', 'name email');

  if (!media) {
    throw new ApiError(404, 'Media asset not found.', 'MEDIA_NOT_FOUND');
  }

  return serializeMedia(media);
}

async function deleteMediaItem(id) {
  const media = await Media.findById(id);
  if (!media) {
    throw new ApiError(404, 'Media asset not found.', 'MEDIA_NOT_FOUND');
  }

  const filePath = media.file;
  await Media.deleteOne({ _id: media._id });
  removeDiskFileIfLocal(filePath);
  return { deletedId: String(media._id) };
}

async function bulkDeleteMedia(ids = []) {
  const validIds = Array.isArray(ids) ? ids.filter(Boolean) : [];
  if (validIds.length === 0) {
    throw new ApiError(400, 'Please select at least one media asset to delete.', 'NO_MEDIA_IDS');
  }

  const docs = await Media.find({ _id: { $in: validIds } }).lean();
  await Media.deleteMany({ _id: { $in: validIds } });
  for (const doc of docs) {
    removeDiskFileIfLocal(doc.file);
  }
  return { deletedCount: docs.length };
}

async function listHomeGallery() {
  let docs = await Media.find({ showInHomeGallery: true })
    .populate('uploader', 'name email')
    .sort({ galleryOrder: 1, createdAt: 1, _id: 1 })
    .limit(30)
    .lean();

  if (docs.length === 0) {
    docs = await Media.find({})
      .populate('uploader', 'name email')
      .sort({ createdAt: 1, _id: 1 })
      .limit(8)
      .lean();
  }

  return docs.map(serializeMedia);
}

async function reorderHomeGallery(orderedIds = []) {
  const ids = Array.isArray(orderedIds) ? orderedIds.filter(Boolean) : [];
  if (ids.length === 0) {
    return listHomeGallery();
  }

  const ops = ids.map((id, idx) => ({
    updateOne: {
      filter: { _id: id },
      update: { $set: { galleryOrder: idx + 1, showInHomeGallery: true } },
    },
  }));

  await Media.bulkWrite(ops);
  return listHomeGallery();
}

module.exports = {
  serializeMedia,
  listMedia,
  createMediaFromUpload,
  getMediaById,
  updateMediaDetails,
  deleteMediaItem,
  bulkDeleteMedia,
  listHomeGallery,
  reorderHomeGallery,
};

