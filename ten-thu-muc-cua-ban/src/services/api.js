import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

// ✅ Trỏ về Backend đang chạy ở localhost:5000
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Tự động nhét token vào mỗi request nếu có
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Bắt lỗi response tập trung
apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    console.error('Lỗi gọi API:', error);
    return Promise.reject(error);
  }
);

// ==========================================
// 📦 CÁC HÀM GỌI API SẢN PHẨM
// ==========================================

/** Lấy toàn bộ danh sách sản phẩm */
export const getProducts = (params = {}) => apiClient.get('/api/products', { params });

/** Lấy 1 sản phẩm theo ID */
export const getProductById = (id) => apiClient.get(`/api/products/${id}`);

/** Ghi nhận 1 lượt xem/truy cập trang chi tiết sản phẩm */
export const recordProductView = (id, payload = {}) => apiClient.post(`/api/products/${id}/view`, payload);

/** Lấy danh sách dữ liệu trang sản phẩm (hỗ trợ query line, series, q) */
export const getProductPages = (params = {}) => apiClient.get('/api/product-pages', { params });

/** Lấy dữ liệu trang sản phẩm (ví dụ: z-fold7) */
export const getProductPageById = (id) => apiClient.get(`/api/product-pages/${id}`);

/** Lấy danh sách đánh giá theo sản phẩm */
export const getProductReviews = (id) => apiClient.get(`/api/products/${id}/reviews`);

/** Gửi đánh giá mới cho sản phẩm */
export const createProductReview = (id, payload) => apiClient.post(`/api/products/${id}/reviews`, payload);

/** Gợi ý sản phẩm bằng AI qua backend để không lộ API key trên frontend */
export const getAiRecommendations = (payload) => apiClient.post('/api/ai/recommendations', payload);

export const askAiChatbot = (payload) => apiClient.post('/api/ai/chat', payload);

/** Đăng ký tài khoản */
export const authRegister = (payload) => apiClient.post('/api/auth/register', payload);

/** Đăng nhập tài khoản */
export const authLogin = (payload) => apiClient.post('/api/auth/login', payload);

/** Yêu cầu mã đặt lại mật khẩu */
export const authForgotPassword = (payload) => apiClient.post('/api/auth/forgot-password', payload);

/** Đặt lại mật khẩu bằng mã reset */
export const authResetPassword = (payload) => apiClient.post('/api/auth/reset-password', payload);

/** Tạo đơn hàng và lưu vào database */
export const createOrder = (payload) => apiClient.post('/api/orders', payload);

// ==========================================
// 🛠️ CÁC HÀM GỌI API QUẢN TRỊ
// ==========================================

/** Tổng quan doanh thu, đơn hàng, tồn kho */
export const getAdminOverview = () => apiClient.get('/api/admin/overview');

/** Danh sách sản phẩm dành cho admin */
export const getAdminProducts = () => apiClient.get('/api/admin/products');

/** Tạo sản phẩm mới */
export const createAdminProduct = (payload) => apiClient.post('/api/admin/products', payload);

/** Cập nhật sản phẩm */
export const updateAdminProduct = (id, payload) => apiClient.put(`/api/admin/products/${id}`, payload);

/** Xóa sản phẩm */
export const deleteAdminProduct = (id) => apiClient.delete(`/api/admin/products/${id}`);

/** Danh sách đánh giá cho admin */
export const getAdminReviews = () => apiClient.get('/api/admin/reviews');

/** Xóa một đánh giá */
export const deleteAdminReview = (reviewId) => apiClient.delete(`/api/admin/reviews/${reviewId}`);

/** Danh sách đơn hàng cho admin */
export const getAdminOrders = () => apiClient.get('/api/admin/orders');

/** Danh sách người dùng cho admin */
export const getAdminUsers = () => apiClient.get('/api/admin/users');

/** Cập nhật trạng thái đơn hàng */
export const updateAdminOrderStatus = (orderId, payload) =>
  apiClient.patch(`/api/admin/orders/${orderId}/status`, payload);

export const getProductQuestions = (id) => apiClient.get(`/api/products/${id}/questions`);

export const createProductQuestion = (id, payload) => apiClient.post(`/api/products/${id}/questions`, payload);

export const getAdminQuestions = () => apiClient.get('/api/admin/questions');

export const replyAdminQuestion = (questionId, payload) =>
  apiClient.patch(`/api/admin/questions/${questionId}/reply`, payload);

export const deleteAdminQuestion = (questionId) => apiClient.delete(`/api/admin/questions/${questionId}`);

export default apiClient;
