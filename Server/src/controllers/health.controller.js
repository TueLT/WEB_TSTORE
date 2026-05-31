const getHealth = (req, res) => {
  res.json({
    message: '🚀 Samsung Store Backend đang chạy!',
    endpoints: {
      getAllProducts: 'GET  /api/products',
      filterByCategory: 'GET  /api/products?category=Điện thoại',
      filterBySeries: 'GET  /api/products?series=Galaxy S',
      getAllSeries: 'GET  /api/products/series',
      getOneProduct: 'GET  /api/products/:id',
      createProduct: 'POST /api/products',
      updateProduct: 'PUT  /api/products/:id',
      deleteProduct: 'DELETE /api/products/:id',
      updateStock: 'PATCH /api/products/:id/stock',
      getProductReviews: 'GET  /api/products/:id/reviews',
      createReview: 'POST /api/products/:id/reviews',
      createOrder: 'POST /api/orders',
      getOrder: 'GET /api/orders/:code',
      getAdminOrders: 'GET /api/admin/orders',
      getProductPages: 'GET  /api/product-pages',
      getGalaxyZPages: 'GET  /api/product-pages?line=Galaxy%20Z',
      getProductPageById: 'GET  /api/product-pages/:id',
      register: 'POST /api/auth/register',
      login: 'POST /api/auth/login',
      forgotPassword: 'POST /api/auth/forgot-password',
      resetPassword: 'POST /api/auth/reset-password',
    },
  });
};

module.exports = {
  getHealth,
};
