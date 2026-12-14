const asyncHandler = require('../../utils/asyncHandler');
const { sendSuccess } = require('../../utils/ApiResponse');
const authService = require('./auth.service');

const register = asyncHandler(async (req, res) => {
  const session = await authService.registerUser(req.body);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Welcome to VEDANTYOGKULAM. Account created successfully.',
    data: session,
  });
});

const login = asyncHandler(async (req, res) => {
  const session = await authService.loginWithCredentials(req.body);
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Signed in successfully.',
    data: session,
  });
});

const googleOAuthSync = asyncHandler(async (req, res) => {
  const session = await authService.syncGoogleUser(req.body);
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Google sanctuary session synced.',
    data: session,
  });
});

const refresh = asyncHandler(async (req, res) => {
  const session = await authService.refreshUserTokens(req.body.refreshToken);
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Session tokens refreshed.',
    data: session,
  });
});

const logout = asyncHandler(async (req, res) => {
  await authService.logoutUser(req.user._id, req.body || {});
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Signed out cleanly.',
    data: null,
  });
});

const me = asyncHandler(async (req, res) => {
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Authenticated member profile retrieved.',
    data: {
      user: req.user.toSafeJSON(),
    },
  });
});

const changePassword = asyncHandler(async (req, res) => {
  const session = await authService.changeUserPassword(req.user._id, req.body);
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Password updated successfully.',
    data: session,
  });
});

module.exports = {
  register,
  login,
  googleOAuthSync,
  refresh,
  logout,
  me,
  changePassword,
};

