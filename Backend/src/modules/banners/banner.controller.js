const asyncHandler = require('../../utils/asyncHandler');
const { sendSuccess } = require('../../utils/ApiResponse');
const { hasPermission } = require('../../constants/roles');
const bannerService = require('./banner.service');

const getBanners = asyncHandler(async (req, res) => {
  const canManage = Boolean(req.user && hasPermission(req.user, 'classes:manage'));
  const includeInactive = canManage && req.query.all === 'true';
  const banners = await bannerService.listBanners(includeInactive);

  return sendSuccess(res, {
    message: 'Promotional banners loaded',
    data: { banners },
  });
});

const createBanner = asyncHandler(async (req, res) => {
  const banner = await bannerService.createBanner(req.body);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Promotional banner created',
    data: { banner },
  });
});

const updateBanner = asyncHandler(async (req, res) => {
  const banner = await bannerService.updateBanner(req.params.id, req.body);
  return sendSuccess(res, {
    message: 'Promotional banner updated',
    data: { banner },
  });
});

const deleteBanner = asyncHandler(async (req, res) => {
  const result = await bannerService.deleteBanner(req.params.id);
  return sendSuccess(res, {
    message: 'Promotional banner deleted',
    data: result,
  });
});

module.exports = {
  getBanners,
  createBanner,
  updateBanner,
  deleteBanner,
};

