const adminService = require('../services/admin.service');

const getOverview = async (req, res) => res.status(200).json(await adminService.getAdminOverview());

const listProducts = async (req, res) => res.status(200).json(await adminService.getAdminProducts());

const listOrders = async (req, res) => res.status(200).json(await adminService.getAdminOrders());

const listUsers = async (req, res) => res.status(200).json(await adminService.getAdminUsers());

const updateOrderStatus = async (req, res) =>
  res.status(200).json(await adminService.updateAdminOrderStatus(req.params.id, req.body));

const createProduct = async (req, res) => res.status(201).json(await adminService.createAdminProduct(req.body));

const updateProduct = async (req, res) =>
  res.status(200).json(await adminService.updateAdminProduct(req.params.id, req.body));

const deleteProduct = async (req, res) =>
  res.status(200).json(await adminService.deleteAdminProduct(req.params.id));

const listReviews = async (req, res) => res.status(200).json(await adminService.getAdminReviews());

const deleteReview = async (req, res) =>
  res.status(200).json(await adminService.deleteReviewForAdmin(req.params.reviewId));

const listQuestions = async (req, res) => res.status(200).json(await adminService.getAdminQuestions());

const answerQuestion = async (req, res) =>
  res.status(200).json(await adminService.answerQuestionForAdmin(req.params.questionId, req.body, req.authUser));

const deleteQuestion = async (req, res) =>
  res.status(200).json(await adminService.deleteQuestionForAdmin(req.params.questionId));

module.exports = {
  answerQuestion,
  createProduct,
  deleteProduct,
  deleteQuestion,
  deleteReview,
  getOverview,
  listOrders,
  listProducts,
  listQuestions,
  listReviews,
  listUsers,
  updateOrderStatus,
  updateProduct,
};
