const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const ApiError = require('./ApiError');

function signAccessToken(user) {
  return jwt.sign(
    {
      sub: String(user._id),
      email: user.email,
      role: user.role,
      tokenVersion: user.tokenVersion || 0,
      type: 'access',
    },
    env.jwt.accessSecret,
    { expiresIn: env.jwt.accessExpiresIn }
  );
}

function signRefreshToken(user) {
  return jwt.sign(
    {
      sub: String(user._id),
      tokenVersion: user.tokenVersion || 0,
      jti: crypto.randomUUID(),
      type: 'refresh',
    },
    env.jwt.refreshSecret,
    { expiresIn: env.jwt.refreshExpiresIn }
  );
}

function verifyAccessToken(token) {
  try {
    const decoded = jwt.verify(token, env.jwt.accessSecret);
    if (decoded.type !== 'access') {
      throw new ApiError(401, 'Invalid token type', 'INVALID_TOKEN');
    }
    return decoded;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(401, 'Invalid or expired access token', 'UNAUTHORIZED');
  }
}

function verifyRefreshToken(token) {
  try {
    const decoded = jwt.verify(token, env.jwt.refreshSecret);
    if (decoded.type !== 'refresh') {
      throw new ApiError(401, 'Invalid refresh token type', 'INVALID_REFRESH_TOKEN');
    }
    return decoded;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(401, 'Refresh token expired or invalid', 'INVALID_REFRESH_TOKEN');
  }
}

function hashToken(token) {
  return crypto.createHash('sha256').update(String(token)).digest('hex');
}

function getTokenExpiryTimestamp(token) {
  const decoded = jwt.decode(token);
  if (decoded && typeof decoded.exp === 'number') {
    return decoded.exp * 1000;
  }
  return Date.now() + 15 * 60 * 1000;
}

module.exports = {
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  hashToken,
  getTokenExpiryTimestamp,
};

