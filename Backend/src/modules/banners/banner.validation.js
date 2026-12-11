const { z } = require('zod');

const bannerPayloadSchema = z.object({
  title: z.string().trim().min(2, 'Banner title is required').max(160),
  subtitle: z.string().trim().max(360).optional().default(''),
  badgeText: z.string().trim().max(80).optional().default('LIMITED TIME OFFER'),
  mediaUrl: z.string().trim().min(1, 'Desktop banner image or GIF URL is required').max(600),
  mobileMediaUrl: z.string().trim().max(600).optional().default(''),
  ctaLabel: z.string().trim().max(60).optional().default('Claim Offer Now'),
  ctaLink: z.string().trim().max(300).optional().default('/online-courses'),
  linkedCourseSlug: z.string().trim().max(200).optional().default(''),
  priceLabel: z.string().trim().max(40).optional().default(''),
  originalPriceLabel: z.string().trim().max(40).optional().default(''),
  showCountdown: z.boolean().optional().default(true),
  isActive: z.boolean().optional().default(true),
  sortOrder: z.coerce.number().int().optional().default(0),
});

module.exports = {
  bannerPayloadSchema,
};

