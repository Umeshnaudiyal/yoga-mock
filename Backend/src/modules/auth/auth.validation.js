const { z } = require('zod');

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your full name').max(80),
  email: z.string().trim().email('Please enter a valid email address').toLowerCase(),
  phone: z
    .union([
      z.literal(''),
      z
        .string()
        .trim()
        .min(7, 'Please enter a valid mobile number')
        .max(24, 'Mobile number is too long')
        .regex(/^[+\d\s()-]{7,24}$/, 'Please enter a valid mobile number'),
    ])
    .optional()
    .default(''),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters long')
    .max(72, 'Password must be 72 characters or fewer'),
  practiceLevel: z
    .enum(['Beginner', 'Intermediate', 'Deepening Practice', 'Teacher Trainee'])
    .optional(),
});

const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

const googleOAuthSyncSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  name: z.string().trim().min(1).max(80),
  googleId: z.string().trim().min(4),
  avatar: z.string().trim().optional().default(''),
});

const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required'),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().optional(),
  newPassword: z
    .string()
    .min(8, 'New password must be at least 8 characters long')
    .max(72),
});

module.exports = {
  registerSchema,
  loginSchema,
  googleOAuthSyncSchema,
  refreshTokenSchema,
  changePasswordSchema,
};

