const productService = require('../services/product.service');
const questionService = require('../services/question.service');
const reviewService = require('../services/review.service');
const { getAuthUserFromRequest } = require('../services/auth.service');

const listProducts = async (req, res) => {
  return res.status(200).json(await productService.getProducts(req.query));
};

const listSeries = async (req, res) => {
  return res.status(200).json(await productService.getProductSeries());
};

const getProduct = async (req, res) => {
  return res.status(200).json(await productService.getProductById(req.params.id));
};

const createProduct = async (req, res) => {
  return res.status(201).json(await productService.createProduct(req.body));
};

const updateProduct = async (req, res) => {
  return res.status(200).json(await productService.updateProduct(req.params.id, req.body));
};

const deleteProduct = async (req, res) => {
  return res.status(200).json(await productService.deleteProduct(req.params.id));
};

const updateStock = async (req, res) => {
  return res.status(200).json(await productService.updateProductStock(req.params.id, req.body));
};

const recordView = async (req, res) => {
  const authenticatedUser = await getAuthUserFromRequest(req);
  return res.status(200).json(await productService.recordProductView(req.params.id, req.body, authenticatedUser));
};

const listReviews = async (req, res) => {
  return res.status(200).json(await reviewService.getProductReviewSummary(req.params.id));
};

const createReview = async (req, res) => {
  const authenticatedUser = await getAuthUserFromRequest(req);
  return res.status(201).json(await reviewService.createProductReview(req.params.id, req.body, authenticatedUser));
};

const listQuestions = async (req, res) => {
  return res.status(200).json(await questionService.getQuestionsByProductId(req.params.id));
};

const createQuestion = async (req, res) => {
  const authenticatedUser = await getAuthUserFromRequest(req);
  return res.status(201).json(await questionService.createProductQuestion(req.params.id, req.body, authenticatedUser));
};

module.exports = {
  createQuestion,
  createProduct,
  createReview,
  deleteProduct,
  getProduct,
  listQuestions,
  listProducts,
  listReviews,
  listSeries,
  recordView,
  updateProduct,
  updateStock,
};
