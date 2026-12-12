const express = require('express');
const { authenticate } = require('../../middlewares/auth.middleware');
const validate = require('../../middlewares/validate.middleware');
const { createReviewSchema } = require('./review.validation');
const reviewController = require('./review.controller');

const router = express.Router();

router.get('/', reviewController.getReviews);
router.post('/', authenticate, validate({ body: createReviewSchema }), reviewController.postReview);

module.exports = router;

