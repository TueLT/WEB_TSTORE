const express = require('express');

const adminRoutes = require('./admin.routes');
const aiRoutes = require('./ai.routes');
const authRoutes = require('./auth.routes');
const healthRoutes = require('./health.routes');
const orderRoutes = require('./order.routes');
const productPageRoutes = require('./productPage.routes');
const productRoutes = require('./product.routes');

const router = express.Router();

router.use('/api/ai', aiRoutes);
router.use('/api/orders', orderRoutes);
router.use('/api/products', productRoutes);
router.use('/api/admin', adminRoutes);
router.use('/api/product-pages', productPageRoutes);
router.use('/api/auth', authRoutes);
router.use('/', healthRoutes);

module.exports = router;
