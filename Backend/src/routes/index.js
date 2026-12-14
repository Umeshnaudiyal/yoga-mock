const express = require('express');
const { getDatabaseStatus } = require('../config/database');
const { sendSuccess } = require('../utils/ApiResponse');
const authRoutes = require('../modules/auth/auth.routes');
const userRoutes = require('../modules/users/user.routes');
const bookingRoutes = require('../modules/bookings/booking.routes');
const mediaRoutes = require('../modules/media/media.routes');
const blogRoutes = require('../modules/blogs/blog.routes');
const courseRoutes = require('../modules/courses/course.routes');
const classRoutes = require('../modules/classes/class.routes');
const bannerRoutes = require('../modules/banners/banner.routes');
const reviewRoutes = require('../modules/reviews/review.routes');

const router = express.Router();

router.get('/health', (_req, res) => {
  return sendSuccess(res, {
    message: 'VEDANTYOGKULAM API is healthy',
    data: {
      service: 'ritesh-yoga-backend',
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.round(process.uptime()),
      database: getDatabaseStatus(),
    },
  });
});

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/bookings', bookingRoutes);
router.use('/media', mediaRoutes);
router.use('/blogs', blogRoutes);
router.use('/courses', courseRoutes);
router.use('/classes', classRoutes);
router.use('/banners', bannerRoutes);
router.use('/reviews', reviewRoutes);

module.exports = router;

