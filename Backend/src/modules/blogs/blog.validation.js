const { z } = require('zod');

const faqSchema = z.object({
  question: z.string().trim().max(320).default(''),
  answer: z.string().trim().max(2000).default(''),
});

const yogaDetailsSchema = z
  .object({
    practiceLevel: z
      .enum(['All Levels', 'Beginner', 'Intermediate', 'Advanced'])
      .optional(),
    yogaStyle: z.string().trim().max(100).optional(),
    durationMinutes: z.coerce.number().int().min(1).max(300).optional(),
    readingTimeMinutes: z.coerce.number().int().min(1).max(90).optional(),
    bestTimeToPractice: z.string().trim().max(120).optional(),
    sanskritTerm: z.string().trim().max(120).optional(),
    targetFocus: z.array(z.string().trim().min(1).max(80)).optional(),
    propsRequired: z.array(z.string().trim().min(1).max(80)).optional(),
    benefits: z.array(z.string().trim().min(1).max(200)).optional(),
    precautions: z.string().trim().max(600).optional(),
  })
  .optional();

const metadataSchema = z
  .object({
    metaTitle: z.string().trim().max(220).optional(),
    metaKeywords: z.string().trim().max(400).optional(),
    metaDescription: z.string().trim().max(500).optional(),
    canonicalUrl: z.string().trim().max(400).optional(),
    allowIndexing: z.boolean().optional(),
  })
  .optional();

const createBlogSchema = z.object({
  title: z
    .string({ required_error: 'Blog title is required' })
    .trim()
    .min(3, 'Blog title must be at least 3 characters long')
    .max(220),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug can only contain lowercase letters, numbers, and hyphens')
    .optional()
    .or(z.literal('')),
  excerpt: z.string().trim().max(500).optional(),
  content: z
    .string({ required_error: 'Article content is required' })
    .trim()
    .min(10, 'Article content must be at least 10 characters'),
  status: z.enum(['publish', 'published', 'draft', 'pending', 'trash']).optional(),
  featuredMedia: z.string().trim().nullable().optional(),
  categories: z.array(z.string().trim().min(1)).min(1, 'Select at least one category').optional(),
  tags: z.array(z.string().trim().min(1).max(60)).optional(),
  featured: z.boolean().optional(),
  yogaDetails: yogaDetailsSchema,
  faqs: z.array(faqSchema).optional(),
  metadata: metadataSchema,
});

const updateBlogSchema = z.object({
  title: z.string().trim().min(3).max(220).optional(),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug can only contain lowercase letters, numbers, and hyphens')
    .optional()
    .or(z.literal('')),
  excerpt: z.string().trim().max(500).optional(),
  content: z.string().trim().min(1).optional(),
  status: z.enum(['publish', 'published', 'draft', 'pending', 'trash']).optional(),
  featuredMedia: z.string().trim().nullable().optional(),
  categories: z.array(z.string().trim().min(1)).optional(),
  tags: z.array(z.string().trim().min(1).max(60)).optional(),
  featured: z.boolean().optional(),
  yogaDetails: yogaDetailsSchema,
  faqs: z.array(faqSchema).optional(),
  metadata: metadataSchema,
});

const createCategorySchema = z.object({
  name: z
    .string({ required_error: 'Category name is required' })
    .trim()
    .min(2, 'Category name must be at least 2 characters')
    .max(80),
  description: z.string().trim().max(260).optional(),
});

module.exports = {
  createBlogSchema,
  updateBlogSchema,
  createCategorySchema,
};

