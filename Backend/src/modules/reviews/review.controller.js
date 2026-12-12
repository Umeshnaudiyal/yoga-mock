const { sendSuccess } = require('../../utils/ApiResponse');
const reviewService = require('./review.service');

async function getReviews(_req, res, next) {
  try {
    const data = await reviewService.listReviews();
    return sendSuccess(res, {
      message: 'Reviews loaded',
      data,
    });
  } catch (err) {
    return next(err);
  }
}

async function postReview(req, res, next) {
  try {
    const data = await reviewService.createReview(req.user, req.body);
    return sendSuccess(res, {
      statusCode: 201,
      message: 'Thank you for sharing your yogic experience!',
      data,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getReviews,
  postReview,
};

