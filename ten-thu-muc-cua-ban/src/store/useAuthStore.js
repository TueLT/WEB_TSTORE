import { create } from 'zustand';
import useCartStore from './useCartStore';

const getStoredUser = () => {
  try {
    const raw = localStorage.getItem('authUser');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const initialUser = getStoredUser();
const initialToken = localStorage.getItem('token');

const useAuthStore = create((set) => ({
  user: initialUser,
  isAuthenticated: Boolean(initialToken),

  login: (userData, token) => {
    if (token) {
      localStorage.setItem('token', token);
    }
    if (userData) {
      localStorage.setItem('authUser', JSON.stringify(userData));
    }
    set({ user: userData || null, isAuthenticated: true });
  },

  // Đăng xuất: xóa auth + reset sạch giỏ hàng (cả state lẫn localStorage)
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('authUser');
    // Xóa giỏ hàng qua Zustand store → persist middleware tự cập nhật localStorage
    useCartStore.getState().clearCart();
    set({ user: null, isAuthenticated: false });
  },
}));

export default useAuthStore;