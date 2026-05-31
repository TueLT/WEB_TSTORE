const express = require('express');

const productController = require('../controllers/product.controller');
const { asyncHandler } = require('../middleware/error.middleware');
const { requireAdmin } = require('../middleware/auth.middleware');

const router = express.Router();

router.get('/', asyncHandler(productController.listProducts));
router.post('/', requireAdmin, asyncHandler(productController.createProduct));
router.get('/series', asyncHandler(productController.listSeries));
router.post('/:id/view', asyncHandler(productController.recordView));
router.get('/:id/questions', asyncHandler(productController.listQuestions));
router.post('/:id/questions', asyncHandler(productController.createQuestion));
router.get('/:id/reviews', asyncHandler(productController.listReviews));
router.post('/:id/reviews', asyncHandler(productController.createReview));
router.get('/:id', asyncHandler(productController.getProduct));
router.put('/:id', requireAdmin, asyncHandler(productController.updateProduct));
router.delete('/:id', requireAdmin, asyncHandler(productController.deleteProduct));
router.patch('/:id/stock', requireAdmin, asyncHandler(productController.updateStock));

module.exports = router;
