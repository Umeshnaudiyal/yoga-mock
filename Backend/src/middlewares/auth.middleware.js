const crypto = require('crypto');
const env = require('../config/env');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { verifyAccessToken } = require('../utils/jwt');
const User = require('../modules/users/user.model');

function extractBearerToken(req) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  return token || null;
}

async function resolveUserFromToken(token) {
  const payload = verifyAccessToken(token);
  const user = await User.findById(payload.sub);

  if (!user || !user.isActive) {
    throw new ApiError(401, 'Account not found or deactivated', 'ACCOUNT_INACTIVE');
  }

  if ((user.tokenVersion || 0) !== (payload.tokenVersion || 0)) {
    throw new ApiError(401, 'Session has been revoked', 'TOKEN_REVOKED');
  }

  return user;
}

/** Verify JWT Bearer access token and populate req.user from MongoDB. */
const authenticate = asyncHandler(async (req, _res, next) => {
  const token = extractBearerToken(req);
  if (!token) {
    throw new ApiError(401, 'Authentication token missing', 'UNAUTHORIZED');
  }

  req.user = await resolveUserFromToken(token);
  next();
});

/** Attach req.user when a valid Bearer token exists without blocking anonymous requests. */
const optionalAuthenticate = asyncHandler(async (req, _res, next) => {
  const token = extractBearerToken(req);
  if (token) {
    try {
      req.user = await resolveUserFromToken(token);
    } catch {
      req.user = null;
    }
  }
  next();
});

/** Constant-time verification protecting internal server-to-server NextAuth callbacks. */
function verifyInternalSecret(req, _res, next) {
  const incoming = req.headers['x-internal-auth-secret'];
  if (typeof incoming !== 'string' || !incoming) {
    return next(new ApiError(403, 'Forbidden internal request', 'FORBIDDEN'));
  }

  const incomingBuf = Buffer.from(incoming);
  const expectedBuf = Buffer.from(env.internalAuthSecret);

  if (
    incomingBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(incomingBuf, expectedBuf)
  ) {
    return next(new ApiError(403, 'Invalid internal auth secret', 'FORBIDDEN'));
  }

  return next();
}

module.exports = {
  authenticate,
  optionalAuthenticate,
  verifyInternalSecret,
};

