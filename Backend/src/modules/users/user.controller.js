const asyncHandler = require('../../utils/asyncHandler');
const { sendSuccess } = require('../../utils/ApiResponse');
const userService = require('./user.service');

const updateMe = asyncHandler(async (req, res) => {
  const user = await userService.updateOwnProfile(req.user._id, req.body);
  return sendSuccess(res, {
    message: 'Profile preferences saved.',
    data: { user },
  });
});

const dashboardSummary = asyncHandler(async (req, res) => {
  const summary = await userService.getDashboardSummary(req.user);
  return sendSuccess(res, {
    message: 'Dashboard data loaded.',
    data: summary,
  });
});

const listUsers = asyncHandler(async (req, res) => {
  const members = await userService.listMembers(req.query);
  return sendSuccess(res, {
    message: 'Members retrieved.',
    data: { members },
    meta: { total: members.length },
  });
});

const updateMemberRole = asyncHandler(async (req, res) => {
  const member = await userService.updateMemberRoleAndStatus(
    req.user,
    req.params.id,
    req.body
  );
  return sendSuccess(res, {
    message: 'Member authorization updated.',
    data: { member },
  });
});

module.exports = {
  updateMe,
  dashboardSummary,
  listUsers,
  updateMemberRole,
};

