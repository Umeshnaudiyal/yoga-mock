const { z } = require('zod');
const { ALL_ROLES } = require('../../constants/roles');

const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  phone: z.string().trim().max(30).optional(),
  practiceLevel: z
    .enum(['Beginner', 'Intermediate', 'Deepening Practice', 'Teacher Trainee'])
    .optional(),
  timezone: z.string().trim().min(2).max(60).optional(),
  weeklyGoalMinutes: z.number().int().min(30).max(1200).optional(),
});

const updateMemberRoleSchema = z.object({
  role: z.enum(ALL_ROLES).optional(),
  isActive: z.boolean().optional(),
});

const listUsersQuerySchema = z.object({
  q: z.string().trim().optional(),
  role: z.enum(['all', ...ALL_ROLES]).optional().default('all'),
});

module.exports = {
  updateProfileSchema,
  updateMemberRoleSchema,
  listUsersQuerySchema,
};

