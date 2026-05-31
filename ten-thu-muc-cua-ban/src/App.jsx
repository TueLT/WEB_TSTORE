import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import CategoryPage from './pages/CategoryPage'; 
import ProductDetail from './pages/ProductDetail';
import PhoneProductsPage from './pages/PhoneProductsPage';
import PhoneComparePage from './pages/PhoneComparePage';
import AccessoryProductsPage from './pages/AccessoryProductsPage';
import AccessoryProductDetailPage from './pages/AccessoryProductDetailPage';
import BrandPhoneProductDetailPage from './pages/BrandPhoneProductDetailPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import AccountPage from './pages/AccountPage';
import AdminDashboard from './pages/AdminDashboard';

function App() {
  return (
    <Routes>
      {/* TRANG QUẢN TRỊ ADMIN (Đứng độc lập, không dùng Layout Header/Footer của khách) */}
      <Route path="/admin" element={<AdminDashboard />} />

      {/* Auth đứng riêng để không hiển thị header */}
      <Route path="/login" element={<AccountPage />} />
      <Route path="/account" element={<Navigate to="/login?mode=login" replace />} />

      {/* CÁC TRANG DÀNH CHO KHÁCH HÀNG (Được bọc trong Layout có Header thông minh) */}
      <Route path="/" element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="phones" element={<PhoneProductsPage />} />
        <Route path="phones/compare" element={<PhoneComparePage />} />
        <Route path="phones/:brandSlug/:productId" element={<BrandPhoneProductDetailPage />} />
        <Route path="phones/:brandSlug" element={<PhoneProductsPage />} />
        
        {/* Trang trưng bày Phụ kiện Đẹp Mắt */}
        <Route path="accessories" element={<AccessoryProductsPage />} />
        <Route path="accessories/detail/:productId" element={<AccessoryProductDetailPage />} />
        <Route path="accessories/:accSlug" element={<AccessoryProductsPage />} />

        <Route path="category/:brand" element={<CategoryPage />} />
        
        {/* 📍 ĐÃ SỬA: Đổi :id thành :productId để khớp chính xác với file ProductDetail.jsx 📍 */}
        <Route path="product/:productId" element={<ProductDetail />} />
        
        <Route path="cart" element={<CartPage />} />
        <Route path="checkout" element={<CheckoutPage />} />
        
        {/* Trang 404 bắt mọi đường dẫn gõ sai */}
        <Route path="*" element={<h2 style={{textAlign: 'center', padding: '100px'}}>404 - Trang đang được xây dựng!</h2>} />
      </Route>
    </Routes>
  );
}

export default App;
