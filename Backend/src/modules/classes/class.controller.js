const asyncHandler = require('../../utils/asyncHandler');
const { sendSuccess } = require('../../utils/ApiResponse');
const { hasPermission } = require('../../constants/roles');
const classService = require('./class.service');

const getClasses = asyncHandler(async (req, res) => {
  const canManage = Boolean(req.user && hasPermission(req.user, 'classes:manage'));
  const { classes, statusCounts } = await classService.listClasses(req.query, canManage);

  return sendSuccess(res, {
    message: 'Classes loaded successfully',
    data: { classes, statusCounts },
  });
});

const getClassDetail = asyncHandler(async (req, res) => {
  const canManage = Boolean(req.user && hasPermission(req.user, 'classes:manage'));
  const yogaClass = await classService.getClassBySlugOrId(req.params.slugOrId, canManage);

  return sendSuccess(res, {
    message: 'Class loaded successfully',
    data: { yogaClass },
  });
});

const createClass = asyncHandler(async (req, res) => {
  const yogaClass = await classService.createClass(req.body);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Class created successfully',
    data: { yogaClass },
  });
});

const updateClass = asyncHandler(async (req, res) => {
  const yogaClass = await classService.updateClass(req.params.id, req.body);
  return sendSuccess(res, {
    message: 'Class updated successfully',
    data: { yogaClass },
  });
});

const updateClassStatus = asyncHandler(async (req, res) => {
  const yogaClass = await classService.updateClassStatus(req.params.id, req.body.status);
  return sendSuccess(res, {
    message: 'Class status updated successfully',
    data: { yogaClass },
  });
});

const deleteClass = asyncHandler(async (req, res) => {
  const result = await classService.deleteClass(req.params.id);
  return sendSuccess(res, {
    message: 'Class deleted successfully',
    data: result,
  });
});

module.exports = {
  getClasses,
  getClassDetail,
  createClass,
  updateClass,
  updateClassStatus,
  deleteClass,
};

