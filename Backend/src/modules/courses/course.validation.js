const { z } = require('zod');
const { COURSE_LEVELS } = require('./course.model');

const curriculumItemSchema = z.object({
  step: z.string().trim().max(80).default(''),
  title: z.string().trim().max(160).default(''),
  details: z.string().trim().max(500).default(''),
});

const coursePayloadSchema = z.object({
  title: z.string().trim().min(3, 'Course title is required').max(180),
  slug: z.string().trim().max(200).optional().default(''),
  subtitle: z.string().trim().max(220).optional().default(''),
  summary: z.string().trim().max(420).optional().default(''),
  description: z.string().trim().max(25000).optional().default(''),
  packCategory: z.string().trim().min(1).max(80).optional().default('monthly'),
  level: z.enum(COURSE_LEVELS).optional().default('All Levels'),
  format: z.string().trim().max(120).optional().default('Live Online Cohort · Zoom + Replay'),
  durationLabel: z.string().trim().max(120).optional().default('1 Month · 24 Live Sessions'),
  scheduleLabel: z.string().trim().max(140).optional().default('Mon – Sat · Morning & Evening IST'),
  currency: z.enum(['INR', 'USD']).optional().default('INR'),
  price: z.coerce.number().min(0, 'Price must be 0 or more'),
  originalPrice: z.coerce.number().min(0).optional().default(0),
  thumbnail: z.string().trim().max(600).optional().default('/images/hero-ritesh.webp'),
  instructorName: z.string().trim().max(100).optional().default('Acharya Tejendra'),
  highlights: z.array(z.string().trim().max(180)).optional().default([]),
  curriculum: z.array(curriculumItemSchema).optional().default([]),
  isTrending: z.boolean().optional().default(false),
  isFeatured: z.boolean().optional().default(false),
  showPriceDropAnimation: z.boolean().optional().default(false),
  offerBadgeText: z.string().trim().max(120).optional().default("Now or Never · Don't Miss This Cohort"),
  status: z.enum(['published', 'draft']).optional().default('published'),
  sortOrder: z.coerce.number().int().optional().default(0),
  seoTitle: z.string().trim().max(180).optional().default(''),
  seoDescription: z.string().trim().max(340).optional().default(''),
});

const coursePackSchema = z.object({
  name: z.string().trim().min(2, 'Pack name is required').max(80),
  shortLabel: z.string().trim().max(50).optional().default(''),
});

module.exports = {
  coursePayloadSchema,
  coursePackSchema,
};

