const ORDER_STATUS_LABELS = {
  pending: 'Đang xử lý',
  awaiting_payment: 'Chờ chuyển khoản',
  confirmed: 'Đã xác nhận',
  shipping: 'Đang vận chuyển',
  completed: 'Hoàn tất',
  cancelled: 'Đã hủy',
};

const PAYMENT_METHOD_LABELS = {
  cod: 'Thanh toán khi nhận hàng',
  bank: 'Chuyển khoản ngân hàng',
  ewallet: 'Ví điện tử',
};

const PAYMENT_STATUS_LABELS = {
  unpaid: 'Chưa thanh toán',
  pending: 'Chờ thanh toán',
  paid: 'Đã thanh toán',
};

module.exports = {
  ORDER_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_LABELS,
};
