const ApiError = require('../utils/ApiError');
const { hasPermission } = require('../constants/roles');

/** Enforce role-based authorization (RBAC) for one or more permitted roles. */
function authorizeRoles(...allowedRoles) {
  return function roleGuard(req, _res, next) {
    if (!req.user) {
      return next(new ApiError(401, 'Authentication required', 'UNAUTHORIZED'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new ApiError(
          403,
          'You do not have permission to perform this action',
          'FORBIDDEN_ROLE'
        )
      );
    }

    return next();
  };
}

/** Enforce fine-grained permission authorization against role + user permissions. */
function authorizePermission(permission) {
  return function permissionGuard(req, _res, next) {
    if (!req.user) {
      return next(new ApiError(401, 'Authentication required', 'UNAUTHORIZED'));
    }

    if (!hasPermission(req.user, permission)) {
      return next(
        new ApiError(403, `Missing required permission: ${permission}`, 'FORBIDDEN_PERMISSION')
      );
    }

    return next();
  };
}

module.exports = {
  authorizeRoles,
  authorizePermission,
};

