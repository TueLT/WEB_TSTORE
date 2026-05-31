const express = require('express');

const orderController = require('../controllers/order.controller');
const { asyncHandler } = require('../middleware/error.middleware');

const router = express.Router();

router.post('/', asyncHandler(orderController.createOrder));
router.get('/:code', asyncHandler(orderController.getOrder));

module.exports = router;
