const { Review } = require('../models');
const { randomHex } = require('../utils/security');
const { createHttpError } = require('../utils/httpError');
const { stripMongoFields } = require('../utils/mongo');

const getReviewsByProductId = async (productId = '') =>
  stripMongoFields(await Review.find({ productId }).sort({ createdAt: -1 }).lean());

const buildReviewMeta = (reviewList = []) => {
  const totalReviews = reviewList.length;
  const averageRating =
    totalReviews > 0
      ? Number(
          (
            reviewList.reduce((sum, reviewItem) => sum + Number(reviewItem.rating || 0), 0) /
            totalReviews
          ).toFixed(1)
        )
      : 0;

  return { totalReviews, averageRating };
};

const getProductReviewSummary = async (productId = '') => {
  const normalizedProductId = String(productId || '').trim();

  if (!normalizedProductId) {
    throw createHttpError(400, 'Product id khong hop le.');
  }

  const reviews = await getReviewsByProductId(normalizedProductId);
  const reviewMeta = buildReviewMeta(reviews);

  return {
    productId: normalizedProductId,
    ...reviewMeta,
    reviews,
  };
};

const createProductReview = async (productId = '', payload = {}, authenticatedUser = null) => {
  const normalizedProductId = String(productId || '').trim();
  const { name, rating, comment } = payload || {};

  if (!authenticatedUser) {
    throw createHttpError(401, 'Vui long dang nhap de gui danh gia.');
  }

  if (!normalizedProductId) {
    throw createHttpError(400, 'Product id khong hop le.');
  }

  const normalizedName =
    String(authenticatedUser.fullName || '').trim() || String(name || '').trim();
  const normalizedComment = String(comment || '').trim();
  const normalizedRating = Number(rating);

  if (normalizedName.length < 2) {
    throw createHttpError(400, 'Vui long nhap ten toi thieu 2 ky tu.');
  }

  if (!Number.isInteger(normalizedRating) || normalizedRating < 1 || normalizedRating > 5) {
    throw createHttpError(400, 'So sao danh gia khong hop le.');
  }

  if (normalizedComment.length > 1200) {
    throw createHttpError(400, 'Noi dung danh gia khong duoc vuot qua 1200 ky tu.');
  }

  const newReview = stripMongoFields(
    await Review.create({
      id: `r_${Date.now()}_${randomHex(4)}`,
      productId: normalizedProductId,
      userId: authenticatedUser.id,
      name: normalizedName,
      rating: normalizedRating,
      comment: normalizedComment,
      createdAt: new Date().toISOString(),
    })
  );

  const reviews = await getReviewsByProductId(normalizedProductId);
  const reviewMeta = buildReviewMeta(reviews);

  return {
    message: 'Da gui danh gia thanh cong.',
    review: newReview,
    ...reviewMeta,
  };
};

const getAllReviewsForAdmin = async () =>
  stripMongoFields(await Review.find({}).sort({ createdAt: -1 }).lean());

const deleteReviewForAdmin = async (reviewId = '') => {
  const normalizedReviewId = String(reviewId).trim();

  if (!normalizedReviewId) {
    throw createHttpError(404, 'Khong tim thay danh gia can xoa.');
  }

  const deletedReview = stripMongoFields(await Review.findOneAndDelete({ id: normalizedReviewId }).lean());

  if (!deletedReview) {
    throw createHttpError(404, 'Khong tim thay danh gia can xoa.');
  }

  return {
    message: 'Da xoa danh gia thanh cong.',
    review: deletedReview,
  };
};

module.exports = {
  buildReviewMeta,
  createProductReview,
  deleteReviewForAdmin,
  getAllReviewsForAdmin,
  getProductReviewSummary,
  getReviewsByProductId,
};
