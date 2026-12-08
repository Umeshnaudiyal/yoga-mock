const { ROLES } = require('../../constants/roles');
const ApiError = require('../../utils/ApiError');
const {
  getTokenExpiryTimestamp,
  hashToken,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} = require('../../utils/jwt');
const User = require('../users/user.model');

const REFRESH_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const MAX_ACTIVE_SESSIONS = 5;

async function issueSessionPayload(user) {
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);

  const now = Date.now();
  const activeHashes = (user.refreshTokenHashes || []).filter(
    (item) => item.expiresAt && item.expiresAt.getTime() > now
  );

  activeHashes.push({
    tokenHash: hashToken(refreshToken),
    expiresAt: new Date(now + REFRESH_TTL_MS),
  });

  user.refreshTokenHashes = activeHashes.slice(-MAX_ACTIVE_SESSIONS);
  user.lastLoginAt = new Date();
  await user.save();

  return {
    user: user.toSafeJSON(),
    tokens: {
      accessToken,
      refreshToken,
      accessTokenExpiresAt: getTokenExpiryTimestamp(accessToken),
    },
  };
}

/** Register a new sanctuary member (always defaulted to student role). */
async function registerUser({ name, email, phone, password, practiceLevel }) {
  const existing = await User.findOne({ email });
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists', 'EMAIL_EXISTS');
  }

  const user = await User.create({
    name,
    email,
    phone,
    password,
    role: ROLES.STUDENT,
    provider: 'credentials',
    practiceLevel: practiceLevel || 'Beginner',
  });

  return issueSessionPayload(user);
}

/** Authenticate email & password against MongoDB and issue rotated JWT tokens. */
async function loginWithCredentials({ email, password }) {
  const user = await User.findOne({ email }).select('+password +refreshTokenHashes');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password', 'INVALID_CREDENTIALS');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'Your account has been paused. Contact the studio.', 'ACCOUNT_INACTIVE');
  }

  if (!user.password) {
    throw new ApiError(
      401,
      'This email uses Google Sign-In. Please click Continue with Google.',
      'USE_GOOGLE_OAUTH'
    );
  }

  const matches = await user.comparePassword(password);
  if (!matches) {
    throw new ApiError(401, 'Invalid email or password', 'INVALID_CREDENTIALS');
  }

  return issueSessionPayload(user);
}

/** Upsert/link a verified Google OAuth user into MongoDB while preserving any higher role. */
async function syncGoogleUser({ email, name, googleId, avatar }) {
  let user = await User.findOne({ $or: [{ googleId }, { email }] }).select('+refreshTokenHashes');

  if (user) {
    if (!user.isActive) {
      throw new ApiError(403, 'Your account has been paused. Contact the studio.', 'ACCOUNT_INACTIVE');
    }

    user.googleId = googleId;
    user.emailVerified = true;
    if (avatar && !user.avatar) user.avatar = avatar;
    if (name && !user.name) user.name = name;
    if (user.provider !== 'google' && !user.password) {
      user.provider = 'google';
    }
  } else {
    user = new User({
      name,
      email,
      googleId,
      avatar: avatar || '',
      provider: 'google',
      role: ROLES.STUDENT,
      emailVerified: true,
    });
  }

  return issueSessionPayload(user);
}

/** Rotate an active refresh token and issue a fresh token pair. */
async function refreshUserTokens(rawRefreshToken) {
  const payload = verifyRefreshToken(rawRefreshToken);
  const user = await User.findById(payload.sub).select('+refreshTokenHashes');

  if (!user || !user.isActive) {
    throw new ApiError(401, 'Account not found or inactive', 'UNAUTHORIZED');
  }

  if ((user.tokenVersion || 0) !== (payload.tokenVersion || 0)) {
    throw new ApiError(401, 'Session has been revoked', 'TOKEN_REVOKED');
  }

  const incomingHash = hashToken(rawRefreshToken);
  const now = Date.now();
  const matchingIndex = (user.refreshTokenHashes || []).findIndex(
    (item) => item.tokenHash === incomingHash && item.expiresAt.getTime() > now
  );

  if (matchingIndex === -1) {
    throw new ApiError(401, 'Refresh session expired or already rotated', 'INVALID_REFRESH_TOKEN');
  }

  user.refreshTokenHashes.splice(matchingIndex, 1);
  return issueSessionPayload(user);
}

/** Revoke either the current refresh session or all sessions for a member. */
async function logoutUser(userId, { refreshToken, allDevices = false } = {}) {
  const user = await User.findById(userId).select('+refreshTokenHashes');
  if (!user) return;

  if (allDevices) {
    user.refreshTokenHashes = [];
    user.tokenVersion = (user.tokenVersion || 0) + 1;
  } else if (refreshToken) {
    const incomingHash = hashToken(refreshToken);
    user.refreshTokenHashes = (user.refreshTokenHashes || []).filter(
      (item) => item.tokenHash !== incomingHash
    );
  }

  await user.save();
}

/** Update password cleanly for credential or newly-linked accounts. */
async function changeUserPassword(userId, { currentPassword, newPassword }) {
  const user = await User.findById(userId).select('+password +refreshTokenHashes');
  if (!user) {
    throw new ApiError(404, 'User not found', 'NOT_FOUND');
  }

  if (user.password) {
    if (!currentPassword) {
      throw new ApiError(400, 'Please enter your current password', 'CURRENT_PASSWORD_REQUIRED');
    }
    const matches = await user.comparePassword(currentPassword);
    if (!matches) {
      throw new ApiError(401, 'Current password is incorrect', 'INVALID_CREDENTIALS');
    }
  }

  user.password = newPassword;
  user.tokenVersion = (user.tokenVersion || 0) + 1;
  user.refreshTokenHashes = [];
  return issueSessionPayload(user);
}

module.exports = {
  registerUser,
  loginWithCredentials,
  syncGoogleUser,
  refreshUserTokens,
  logoutUser,
  changeUserPassword,
};

