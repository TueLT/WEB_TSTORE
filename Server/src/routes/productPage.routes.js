const express = require('express');

const productPageController = require('../controllers/productPage.controller');
const { asyncHandler } = require('../middleware/error.middleware');

const router = express.Router();

router.get('/', asyncHandler(productPageController.listProductPages));
router.get('/:id', asyncHandler(productPageController.getProductPage));

module.exports = router;
