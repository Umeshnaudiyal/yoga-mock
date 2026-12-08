const asyncHandler = require('../../utils/asyncHandler');
const { sendSuccess } = require('../../utils/ApiResponse');
const mediaService = require('./media.service');

const listMedia = asyncHandler(async (req, res) => {
  const result = await mediaService.listMedia(req.query);
  return sendSuccess(res, {
    message: 'Media gallery retrieved successfully',
    data: result,
  });
});

const getMediaById = asyncHandler(async (req, res) => {
  const item = await mediaService.getMediaById(req.params.id);
  return sendSuccess(res, {
    message: 'Media asset retrieved successfully',
    data: { item },
  });
});

const uploadMedia = asyncHandler(async (req, res) => {
  const file = req.file || (Array.isArray(req.files) ? req.files[0] : null);
  const item = await mediaService.createMediaFromUpload(file, req.body, req.user);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Image uploaded to media gallery',
    data: { item },
  });
});

const updateMedia = asyncHandler(async (req, res) => {
  const item = await mediaService.updateMediaDetails(req.params.id, req.body);
  return sendSuccess(res, {
    message: 'Media details saved successfully',
    data: { item },
  });
});

const deleteMedia = asyncHandler(async (req, res) => {
  const result = await mediaService.deleteMediaItem(req.params.id);
  return sendSuccess(res, {
    message: 'Media asset removed permanently',
    data: result,
  });
});

const bulkDeleteMedia = asyncHandler(async (req, res) => {
  const result = await mediaService.bulkDeleteMedia(req.body?.ids);
  return sendSuccess(res, {
    message: 'Selected media assets deleted',
    data: result,
  });
});

const getHomeGallery = asyncHandler(async (_req, res) => {
  const items = await mediaService.listHomeGallery();
  return sendSuccess(res, {
    message: 'Home book gallery retrieved successfully',
    data: { items },
  });
});

const reorderHomeGallery = asyncHandler(async (req, res) => {
  const items = await mediaService.reorderHomeGallery(req.body?.orderedIds);
  return sendSuccess(res, {
    message: 'Home book gallery order updated',
    data: { items },
  });
});

module.exports = {
  listMedia,
  getMediaById,
  uploadMedia,
  updateMedia,
  deleteMedia,
  bulkDeleteMedia,
  getHomeGallery,
  reorderHomeGallery,
};

