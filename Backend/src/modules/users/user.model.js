const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { ALL_ROLES, ROLES, getPermissionsForRole } = require('../../constants/roles');

const refreshTokenSubSchema = new mongoose.Schema(
  {
    tokenHash: { type: String, required: true },
    expiresAt: { type: Date, required: true },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [80, 'Name must be at most 80 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    password: {
      type: String,
      select: false,
      default: null,
    },
    role: {
      type: String,
      enum: ALL_ROLES,
      default: ROLES.STUDENT,
      index: true,
    },
    provider: {
      type: String,
      enum: ['credentials', 'google'],
      default: 'credentials',
    },
    googleId: {
      type: String,
      unique: true,
      sparse: true,
      default: undefined,
    },
    avatar: {
      type: String,
      default: '',
    },
    emailVerified: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    practiceLevel: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Deepening Practice', 'Teacher Trainee'],
      default: 'Beginner',
    },
    timezone: {
      type: String,
      trim: true,
      default: 'Asia/Kolkata',
    },
    weeklyGoalMinutes: {
      type: Number,
      min: 30,
      max: 1200,
      default: 180,
    },
    completedSessions: {
      type: Number,
      min: 0,
      default: 4,
    },
    tokenVersion: {
      type: Number,
      default: 0,
    },
    refreshTokenHashes: {
      type: [refreshTokenSubSchema],
      select: false,
      default: [],
    },
    lastLoginAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

userSchema.pre('save', async function hashPasswordIfChanged(next) {
  if (!this.isModified('password') || !this.password) {
    return next();
  }
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  return next();
});

userSchema.methods.comparePassword = async function comparePassword(candidatePassword) {
  if (!this.password || !candidatePassword) return false;
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.toSafeJSON = function toSafeJSON() {
  return {
    id: String(this._id),
    name: this.name,
    email: this.email,
    role: this.role,
    permissions: getPermissionsForRole(this.role),
    provider: this.provider,
    avatar: this.avatar,
    emailVerified: this.emailVerified,
    isActive: this.isActive,
    phone: this.phone,
    practiceLevel: this.practiceLevel,
    timezone: this.timezone,
    weeklyGoalMinutes: this.weeklyGoalMinutes,
    completedSessions: this.completedSessions,
    lastLoginAt: this.lastLoginAt,
    createdAt: this.createdAt,
  };
};

const User = mongoose.models.User || mongoose.model('User', userSchema);

module.exports = User;

