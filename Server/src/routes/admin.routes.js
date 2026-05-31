const express = require('express');

const adminController = require('../controllers/admin.controller');
const { requireAdmin } = require('../middleware/auth.middleware');
const { asyncHandler } = require('../middleware/error.middleware');

const router = express.Router();

router.use(requireAdmin);

router.get('/overview', asyncHandler(adminController.getOverview));
router.get('/products', asyncHandler(adminController.listProducts));
router.post('/products', asyncHandler(adminController.createProduct));
router.put('/products/:id', asyncHandler(adminController.updateProduct));
router.delete('/products/:id', asyncHandler(adminController.deleteProduct));
router.get('/orders', asyncHandler(adminController.listOrders));
router.patch('/orders/:id/status', asyncHandler(adminController.updateOrderStatus));
router.get('/users', asyncHandler(adminController.listUsers));
router.get('/questions', asyncHandler(adminController.listQuestions));
router.patch('/questions/:questionId/reply', asyncHandler(adminController.answerQuestion));
router.delete('/questions/:questionId', asyncHandler(adminController.deleteQuestion));
router.get('/reviews', asyncHandler(adminController.listReviews));
router.delete('/reviews/:reviewId', asyncHandler(adminController.deleteReview));

module.exports = router;
