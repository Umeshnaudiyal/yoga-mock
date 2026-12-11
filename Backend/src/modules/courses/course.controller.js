const asyncHandler = require('../../utils/asyncHandler');
const { sendSuccess } = require('../../utils/ApiResponse');
const { hasPermission } = require('../../constants/roles');
const courseService = require('./course.service');

const getCourses = asyncHandler(async (req, res) => {
  const canManage = Boolean(req.user && hasPermission(req.user, 'classes:manage'));
  const includeDrafts = canManage && req.query.status === 'all';
  const [courses, packs] = await Promise.all([
    courseService.listCourses(req.query, includeDrafts || canManage),
    courseService.listCoursePacks(),
  ]);

  return sendSuccess(res, {
    message: 'Online courses loaded',
    data: { courses, packs },
  });
});

const getCoursePacks = asyncHandler(async (_req, res) => {
  const packs = await courseService.listCoursePacks();
  return sendSuccess(res, {
    message: 'Course packs loaded',
    data: { packs },
  });
});

const createCoursePack = asyncHandler(async (req, res) => {
  const result = await courseService.createCoursePack(req.body);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Course pack created',
    data: result,
  });
});

const getCourseDetail = asyncHandler(async (req, res) => {
  const canManage = Boolean(req.user && hasPermission(req.user, 'classes:manage'));
  const course = await courseService.getCourseBySlug(req.params.slug, canManage);

  return sendSuccess(res, {
    message: 'Online course loaded',
    data: { course },
  });
});

const createCourse = asyncHandler(async (req, res) => {
  const course = await courseService.createCourse(req.body);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Online course created successfully',
    data: { course },
  });
});

const updateCourse = asyncHandler(async (req, res) => {
  const course = await courseService.updateCourse(req.params.id, req.body);
  return sendSuccess(res, {
    message: 'Online course updated successfully',
    data: { course },
  });
});

const deleteCourse = asyncHandler(async (req, res) => {
  const result = await courseService.deleteCourse(req.params.id);
  return sendSuccess(res, {
    message: 'Online course deleted successfully',
    data: result,
  });
});

module.exports = {
  getCourses,
  getCoursePacks,
  createCoursePack,
  getCourseDetail,
  createCourse,
  updateCourse,
  deleteCourse,
};

