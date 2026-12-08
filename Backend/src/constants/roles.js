const ROLES = Object.freeze({
  STUDENT: 'student',
  INSTRUCTOR: 'instructor',
  ADMIN: 'admin',
});

const ALL_ROLES = Object.freeze(Object.values(ROLES));

const ROLE_PERMISSIONS = Object.freeze({
  [ROLES.STUDENT]: Object.freeze([
    'profile:read',
    'profile:update',
    'bookings:read_own',
    'bookings:create',
    'sessions:access',
  ]),
  [ROLES.INSTRUCTOR]: Object.freeze([
    'profile:read',
    'profile:update',
    'bookings:read_all',
    'bookings:update_status',
    'bookings:create',
    'sessions:access',
    'classes:manage',
    'blogs:read',
    'blogs:create',
    'blogs:update',
    'media:manage',
  ]),
  [ROLES.ADMIN]: Object.freeze([
    'profile:read',
    'profile:update',
    'bookings:read_all',
    'bookings:update_status',
    'bookings:create',
    'sessions:access',
    'classes:manage',
    'users:read_all',
    'users:manage_roles',
    'studio:admin',
    'blogs:read',
    'blogs:create',
    'blogs:update',
    'blogs:publish',
    'blogs:delete',
    'media:manage',
  ]),
});

function getPermissionsForRole(role) {
  return ROLE_PERMISSIONS[role] || ROLE_PERMISSIONS[ROLES.STUDENT];
}

function hasPermission(user, permission) {
  if (!user) return false;
  const effectivePermissions = new Set([
    ...getPermissionsForRole(user.role),
    ...(Array.isArray(user.permissions) ? user.permissions : []),
  ]);
  return effectivePermissions.has(permission) || user.role === ROLES.ADMIN;
}

module.exports = {
  ROLES,
  ALL_ROLES,
  ROLE_PERMISSIONS,
  getPermissionsForRole,
  hasPermission,
};

