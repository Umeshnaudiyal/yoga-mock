const asyncHandler = require('../../utils/asyncHandler');
const { sendSuccess } = require('../../utils/ApiResponse');
const blogService = require('./blog.service');

const listBlogs = asyncHandler(async (req, res) => {
  const result = await blogService.listBlogs(req.query, req.user);
  return sendSuccess(res, {
    message: 'Blogs retrieved successfully',
    data: result,
  });
});

const listCategories = asyncHandler(async (req, res) => {
  const categories = await blogService.listCategories(req.query.search || '');
  return sendSuccess(res, {
    message: 'Yoga blog categories retrieved successfully',
    data: { categories },
  });
});

const createCategory = asyncHandler(async (req, res) => {
  const category = await blogService.createCategory(req.body);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Category added successfully',
    data: { category },
  });
});

const getBlog = asyncHandler(async (req, res) => {
  const trackView = req.query.trackView === '1' || req.query.trackView === 'true';
  const result = await blogService.getBlogBySlugOrId(req.params.slugOrId, {
    viewer: req.user,
    trackView,
  });
  return sendSuccess(res, {
    message: 'Blog article retrieved successfully',
    data: result,
  });
});

const createBlog = asyncHandler(async (req, res) => {
  const blog = await blogService.createBlog(req.body, req.user);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Yoga journal post created successfully',
    data: { blog },
  });
});

const updateBlog = asyncHandler(async (req, res) => {
  const blog = await blogService.updateBlog(req.params.id, req.body);
  return sendSuccess(res, {
    message: 'Yoga journal post updated successfully',
    data: { blog },
  });
});

const deleteBlog = asyncHandler(async (req, res) => {
  const permanent = req.query.permanent === '1' || req.query.permanent === 'true';
  const result = await blogService.deleteBlog(req.params.id, { permanent });
  return sendSuccess(res, {
    message: result.permanent ? 'Blog permanently deleted' : 'Blog moved to trash',
    data: result,
  });
});

module.exports = {
  listBlogs,
  listCategories,
  createCategory,
  getBlog,
  createBlog,
  updateBlog,
  deleteBlog,
};

