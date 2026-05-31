import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

import { authForgotPassword, authLogin, authRegister, authResetPassword } from '../services/api';
import useAuthStore from '../store/useAuthStore';

const authCopy = {
  login: {
    title: 'Đăng nhập SMEMBER',
    subtitle: 'Đăng nhập để tích điểm, theo dõi đơn hàng và nhận ưu đãi thành viên.',
    submit: 'Đăng nhập',
    switchPrefix: 'Bạn chưa có tài khoản?',
    switchAction: 'Đăng ký ngay',
    switchTo: 'register',
  },
  register: {
    title: 'Đăng ký SMEMBER',
    subtitle: 'Tạo tài khoản mới để nhận ưu đãi độc quyền và trải nghiệm mua sắm nhanh hơn.',
    submit: 'Đăng ký',
    switchPrefix: 'Đã có tài khoản?',
    switchAction: 'Đăng nhập ngay',
    switchTo: 'login',
  },
  forgot: {
    title: 'Quên mật khẩu',
    subtitle: 'Nhập email hoặc số điện thoại đã đăng ký để nhận mã đặt lại mật khẩu.',
    submit: 'Lấy mã đặt lại',
    switchPrefix: 'Bạn đã nhớ mật khẩu?',
    switchAction: 'Đăng nhập',
    switchTo: 'login',
  },
  reset: {
    title: 'Đặt lại mật khẩu',
    subtitle: 'Nhập mã đặt lại mật khẩu và tạo mật khẩu mới cho tài khoản của bạn.',
    submit: 'Cập nhật mật khẩu',
    switchPrefix: 'Đã đặt lại xong?',
    switchAction: 'Đăng nhập',
    switchTo: 'login',
  },
};

const AUTH_MODES = new Set(['login', 'register', 'forgot', 'reset']);

const initialFormData = {
  fullName: '',
  phone: '',
  email: '',
  password: '',
  confirmPassword: '',
  resetToken: '',
};

export default function AccountPage() {
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [formData, setFormData] = useState(initialFormData);
  const modeParam = searchParams.get('mode') || 'login';
  const authMode = AUTH_MODES.has(modeParam) ? modeParam : 'login';
  const redirectPath = searchParams.get('redirect');
  const resetTokenFromUrl = searchParams.get('token') || '';
  const copy = authCopy[authMode];
  const isAccountMode = authMode === 'login' || authMode === 'register';
  const [bannerMsg, setBannerMsg] = useState(() => {
    try {
      const raw = sessionStorage.getItem('authToast');
      if (raw) {
        sessionStorage.removeItem('authToast');
        const parsed = JSON.parse(raw);
        return parsed?.message || '';
      }
    } catch {
      return '';
    }
    return '';
  });

  useEffect(() => {
    setShowPassword(false);
    setShowConfirmPassword(false);
    setErrorMessage('');
    setFormData((prev) => ({
      ...initialFormData,
      phone: authMode === 'forgot' ? prev.phone : '',
      resetToken: authMode === 'reset' ? resetTokenFromUrl : '',
    }));
  }, [authMode, resetTokenFromUrl]);

  useEffect(() => {
    if (!bannerMsg) return undefined;
    const timerId = setTimeout(() => setBannerMsg(''), 4000);
    return () => clearTimeout(timerId);
  }, [bannerMsg]);

  const switchMode = (nextMode, { keepMessage = false, token = '' } = {}) => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('mode', nextMode);

    if (token) {
      nextParams.set('token', token);
    } else if (nextMode !== 'reset') {
      nextParams.delete('token');
    }

    if (!keepMessage) {
      setErrorMessage('');
      setSuccessMessage('');
    }

    setSearchParams(nextParams, { replace: true });
  };

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errorMessage) {
      setErrorMessage('');
    }
  };

  const handleAuthSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      if (authMode === 'register') {
        const response = await authRegister({
          fullName: formData.fullName.trim(),
          phone: formData.phone.trim(),
          email: formData.email.trim(),
          password: formData.password,
        });

        setSuccessMessage(response.message || 'Đăng ký thành công. Hãy đăng nhập để tiếp tục.');
        switchMode('login', { keepMessage: true });
        return;
      }

      if (authMode === 'forgot') {
        const response = await authForgotPassword({
          identifier: formData.phone.trim(),
        });

        if (response.resetToken) {
          setFormData((prev) => ({
            ...prev,
            password: '',
            confirmPassword: '',
            resetToken: response.resetToken,
          }));
          setSuccessMessage(
            response.emailSent
              ? `${response.message || 'Email đặt lại mật khẩu đã được gửi.'} Mã cũng được tự điền để bạn kiểm thử trên môi trường dev.`
              : `${response.message || 'Mã đặt lại mật khẩu đã được tạo.'} Mã đã được tự điền để bạn kiểm thử.`
          );
          switchMode('reset', { keepMessage: true, token: response.resetToken });
        } else {
          setSuccessMessage(response.message || 'Nếu tài khoản tồn tại, hướng dẫn đặt lại mật khẩu đã được gửi tới email.');
        }
        return;
      }

      if (authMode === 'reset') {
        const response = await authResetPassword({
          token: (formData.resetToken || resetTokenFromUrl).trim(),
          password: formData.password,
          confirmPassword: formData.confirmPassword,
        });

        setSuccessMessage(response.message || 'Đặt lại mật khẩu thành công. Hãy đăng nhập bằng mật khẩu mới.');
        switchMode('login', { keepMessage: true });
        return;
      }

      const response = await authLogin({
        identifier: formData.phone.trim(),
        password: formData.password,
      });

      login(response.user, response.token);
      sessionStorage.setItem(
        'authToast',
        JSON.stringify({
          type: 'success',
          message: response.message || 'Đăng nhập thành công!',
        })
      );

      const safeRedirectPath =
        redirectPath && redirectPath.startsWith('/') && !redirectPath.startsWith('//')
          ? redirectPath
          : '/';

      navigate(response.user?.role === 'admin' ? '/admin' : safeRedirectPath, { replace: true });
    } catch (error) {
      const apiMessage = error?.response?.data?.message;
      setErrorMessage(apiMessage || 'Không thể kết nối tới máy chủ. Vui lòng thử lại.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="account-auth-shell">
      {bannerMsg && (
        <div className="auth-floating-banner">
          <span>{bannerMsg}</span>
          <button type="button" onClick={() => setBannerMsg('')} aria-label="Đóng thông báo">
            ×
          </button>
        </div>
      )}

      <div className="auth-lux-card" key={authMode}>
        <p className="auth-badge">TSTORE Members</p>
        <h1 className="auth-title">{copy.title}</h1>
        <p className="auth-subtitle">{copy.subtitle}</p>

        <form className="auth-lux-form" onSubmit={handleAuthSubmit}>
          {authMode === 'register' && (
            <label className="auth-field">
              <span>Họ và tên</span>
              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleInputChange}
                placeholder="Nhập họ và tên của bạn"
                autoComplete="name"
                required
              />
            </label>
          )}

          {(authMode === 'login' || authMode === 'register' || authMode === 'forgot') && (
            <label className="auth-field">
              <span>{authMode === 'forgot' ? 'Email hoặc số điện thoại' : 'Số điện thoại'}</span>
              <input
                type={authMode === 'forgot' || authMode === 'login' ? 'text' : 'tel'}
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                placeholder={
                  authMode === 'forgot'
                    ? 'Nhập email hoặc số điện thoại đã đăng ký'
                    : authMode === 'login'
                      ? 'Nhập số điện thoại hoặc email'
                      : 'Nhập số điện thoại của bạn'
                }
                autoComplete={authMode === 'forgot' || authMode === 'login' ? 'username' : 'tel'}
                required
              />
            </label>
          )}

          {authMode === 'register' && (
            <label className="auth-field">
              <span>Email</span>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                placeholder="Nhập email của bạn"
                autoComplete="email"
                required
              />
            </label>
          )}

          {authMode === 'reset' && (
            <label className="auth-field">
              <span>Mã đặt lại mật khẩu</span>
              <input
                type="text"
                name="resetToken"
                value={formData.resetToken}
                onChange={handleInputChange}
                placeholder="Nhập mã reset từ email hoặc hệ thống"
                autoComplete="one-time-code"
                required
              />
            </label>
          )}

          {(authMode === 'login' || authMode === 'register' || authMode === 'reset') && (
            <label className="auth-field password-field">
              <span>{authMode === 'reset' ? 'Mật khẩu mới' : 'Mật khẩu'}</span>
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                placeholder={authMode === 'reset' ? 'Nhập mật khẩu mới' : 'Nhập mật khẩu của bạn'}
                autoComplete={authMode === 'login' ? 'current-password' : 'new-password'}
                required
              />
              <button
                type="button"
                className="toggle-password"
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? 'Ẩn' : 'Hiện'}
              </button>
            </label>
          )}

          {authMode === 'reset' && (
            <label className="auth-field password-field">
              <span>Xác nhận mật khẩu mới</span>
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                placeholder="Nhập lại mật khẩu mới"
                autoComplete="new-password"
                required
              />
              <button
                type="button"
                className="toggle-password"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
              >
                {showConfirmPassword ? 'Ẩn' : 'Hiện'}
              </button>
            </label>
          )}

          {authMode === 'login' && (
            <button type="button" className="forgot-password-link" onClick={() => switchMode('forgot')}>
              Quên mật khẩu?
            </button>
          )}

          {authMode === 'forgot' && (
            <button type="button" className="forgot-password-link" onClick={() => switchMode('reset')}>
              Tôi đã có mã đặt lại mật khẩu
            </button>
          )}

          {errorMessage && <p className="auth-feedback error">{errorMessage}</p>}
          {successMessage && <p className="auth-feedback success">{successMessage}</p>}

          <button type="submit" className="auth-submit-btn" disabled={isSubmitting}>
            {isSubmitting ? 'Đang xử lý...' : copy.submit}
          </button>
        </form>

        {isAccountMode && (
          <>
            <div className="auth-divider">
              <span>Hoặc đăng nhập bằng</span>
            </div>

            <div className="social-auth-grid">
              <button type="button" className="social-auth-btn">
                <span className="social-mark google">G</span>
                Google
              </button>
              <button type="button" className="social-auth-btn">
                <span className="social-mark zalo">Z</span>
                Zalo
              </button>
            </div>
          </>
        )}

        <p className="auth-switch-text">
          {copy.switchPrefix}
          <button type="button" onClick={() => switchMode(copy.switchTo)}>
            {copy.switchAction}
          </button>
        </p>
      </div>
    </section>
  );
}
