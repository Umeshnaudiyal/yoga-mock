const { z } = require('zod');

const createReviewSchema = z.object({
  rating: z.coerce.number().int().min(1, 'Please select a star rating').max(5),
  quote: z.string().trim().min(3, 'Please enter a short review headline').max(180),
  body: z.string().trim().min(8, 'Please share a few words about your experience').max(800),
  programLabel: z.string().trim().max(80).optional().default('Verified student'),
});

module.exports = {
  createReviewSchema,
};

