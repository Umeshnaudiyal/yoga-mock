const { z } = require('zod');
const { CLASS_CATEGORIES, CLASS_LEVELS, CLASS_MODES, CLASS_STATUSES } = require('./class.model');

const faqSchema = z.object({
  question: z.string().trim().max(240).default(''),
  answer: z.string().trim().max(2000).default(''),
});

const classPayloadSchema = z.object({
  name: z.string().trim().min(2, 'Class name must be at least 2 characters').max(160),
  slug: z.string().trim().max(180).optional().default(''),
  category: z.enum(CLASS_CATEGORIES).default('Yoga'),
  relatedCourseId: z.string().trim().optional().nullable().default(null),
  mode: z.enum(CLASS_MODES).default('online'),
  location: z.string().trim().max(180).optional().default(''),
  summary: z.string().trim().max(320).optional().default(''),
  description: z.string().trim().max(25000).optional().default(''),
  image: z.string().trim().max(1000).optional().default(''),
  level: z.enum(CLASS_LEVELS).optional().default('All Levels'),
  durationMinutes: z.coerce.number().min(15).max(240).optional().default(60),
  scheduleLabel: z.string().trim().max(140).optional().default('Mon – Sat · Live Online'),
  language: z.string().trim().max(60).optional().default('English'),
  instructorName: z.string().trim().max(120).optional().default('Acharya Tejendra & VedantYogkulam Faculty'),
  benefits: z.array(z.string().trim().max(180)).optional().default([]),
  faqs: z.array(faqSchema).optional().default([]),
  isFeatured: z.boolean().optional().default(false),
  replayIncluded: z.boolean().optional().default(true),
  sortOrder: z.coerce.number().int().optional().default(0),
  status: z.enum(CLASS_STATUSES).optional().default('publish'),
  seoTitle: z.string().trim().max(160).optional().default(''),
  seoDescription: z.string().trim().max(320).optional().default(''),
  seoKeywords: z.string().trim().max(400).optional().default(''),
});

const classStatusSchema = z.object({
  status: z.enum(CLASS_STATUSES),
});

module.exports = {
  classPayloadSchema,
  classStatusSchema,
};

