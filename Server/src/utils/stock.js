function getStatusFromStock(stock) {
  if (stock === 0) return 'Hết hàng';
  if (stock <= 10) return 'Sắp hết';
  return 'Đang bán';
}

module.exports = {
  getStatusFromStock,
};
