const { ROLES } = require('../../constants/roles');
const ApiError = require('../../utils/ApiError');
const { Booking } = require('../bookings/booking.model');
const User = require('./user.model');

const DAILY_LIVE_SCHEDULE = [
  {
    id: 'hatha-sunrise',
    title: 'Hatha Yoga & Breath Alignment',
    instructor: 'Acharya Tejendra',
    time: '06:30 AM – 07:30 AM IST',
    focus: 'Mobility & Pranayama',
    level: 'All Levels',
  },
  {
    id: 'vinyasa-midday',
    title: 'Mindful Flow & Core Stillness',
    instructor: 'Kavita Ji',
    time: '11:00 AM – 11:50 AM IST',
    focus: 'Posture & Stress Relief',
    level: 'Beginner Friendly',
  },
  {
    id: 'pranayama-evening',
    title: 'Sunset Nadi Shodhana & Meditation',
    instructor: 'Acharya Tejendra',
    time: '06:30 PM – 07:15 PM IST',
    focus: 'Nervous System Reset',
    level: 'Guided Breathwork',
  },
];

async function updateOwnProfile(userId, updates) {
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, 'Member account not found', 'NOT_FOUND');
  }

  Object.assign(user, updates);
  await user.save();
  return user.toSafeJSON();
}

async function getDashboardSummary(user) {
  const isStaff = user.role === ROLES.ADMIN || user.role === ROLES.INSTRUCTOR;

  const bookingFilter = isStaff
    ? {}
    : {
        $or: [{ user: user._id }, { email: user.email }],
      };

  const [recentBookings, userBookingsCount] = await Promise.all([
    Booking.find(bookingFilter).sort({ createdAt: -1 }).limit(8),
    Booking.countDocuments(bookingFilter),
  ]);

  let studioMetrics = null;
  if (isStaff) {
    const [totalMembers, activeMembers, pendingBookings, roleCounts] = await Promise.all([
      User.countDocuments({}),
      User.countDocuments({ isActive: true }),
      Booking.countDocuments({ status: 'pending' }),
      User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
    ]);

    const rolesMap = { student: 0, instructor: 0, admin: 0 };
    for (const entry of roleCounts) {
      if (entry._id && entry._id in rolesMap) {
        rolesMap[entry._id] = entry.count;
      }
    }

    studioMetrics = {
      totalMembers,
      activeMembers,
      pendingBookings,
      totalBookings: userBookingsCount,
      roleBreakdown: rolesMap,
    };
  }

  return {
    user: user.toSafeJSON(),
    practice: {
      completedSessions: user.completedSessions || 0,
      weeklyGoalMinutes: user.weeklyGoalMinutes || 180,
      userBookingsCount,
      streakDays: 6,
    },
    upcomingClasses: DAILY_LIVE_SCHEDULE,
    recentBookings: recentBookings.map((booking) => booking.toSafeJSON()),
    studioMetrics,
  };
}

async function listMembers({ q, role }) {
  const filter = {};
  if (role && role !== 'all') {
    filter.role = role;
  }
  if (q) {
    const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: regex }, { email: regex }];
  }

  const users = await User.find(filter).sort({ createdAt: -1 }).limit(100);
  return users.map((member) => member.toSafeJSON());
}

async function updateMemberRoleAndStatus(actorUser, targetUserId, updates) {
  const targetUser = await User.findById(targetUserId);
  if (!targetUser) {
    throw new ApiError(404, 'Member not found', 'NOT_FOUND');
  }

  if (String(targetUser._id) === String(actorUser._id)) {
    if (updates.role && updates.role !== actorUser.role) {
      throw new ApiError(400, 'You cannot change your own admin role', 'SELF_ROLE_LOCK');
    }
    if (updates.isActive === false) {
      throw new ApiError(400, 'You cannot deactivate your own active session', 'SELF_DEACTIVATE');
    }
  }

  if (updates.role && updates.role !== targetUser.role) {
    targetUser.role = updates.role;
    targetUser.tokenVersion = (targetUser.tokenVersion || 0) + 1;
  }
  if (typeof updates.isActive === 'boolean') {
    targetUser.isActive = updates.isActive;
    if (!updates.isActive) {
      targetUser.tokenVersion = (targetUser.tokenVersion || 0) + 1;
    }
  }

  await targetUser.save();
  return targetUser.toSafeJSON();
}

module.exports = {
  updateOwnProfile,
  getDashboardSummary,
  listMembers,
  updateMemberRoleAndStatus,
};

