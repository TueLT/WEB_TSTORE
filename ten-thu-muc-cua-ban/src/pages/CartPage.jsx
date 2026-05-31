import React, { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useCartStore from '../store/useCartStore';
import {
  findStockIssue,
  formatStockIssueMessage,
  normalizeStockQuantity,
} from '../utils/stockAvailability';
import '../styles/_cart-page.scss';

const FREE_SHIPPING_THRESHOLD = 5000000;

const formatPrice = (price) =>
  new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(price);

export default function CartPage() {
  const navigate = useNavigate();
  const cartItems = useCartStore((state) => state.cartItems);
  const updateCartItemQuantity = useCartStore((state) => state.updateCartItemQuantity);
  const removeFromCart = useCartStore((state) => state.removeFromCart);
  const startCheckoutFromCart = useCartStore((state) => state.startCheckoutFromCart);

  const itemCount = useMemo(
    () => cartItems.reduce((total, item) => total + Number(item.qty || 0), 0),
    [cartItems]
  );

  const subtotal = useMemo(
    () => cartItems.reduce((total, item) => total + Number(item.price || 0) * Number(item.qty || 0), 0),
    [cartItems]
  );

  const shippingFee = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : 39000;
  const memberSaving = Math.round(subtotal * 0.06);
  const finalAmount = Math.max(0, subtotal + shippingFee - memberSaving);
  const amountToFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const shippingProgress = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));
  const cartStockIssue = useMemo(() => findStockIssue(cartItems), [cartItems]);

  const handleCheckoutFromCart = () => {
    if (!cartItems.length || cartStockIssue) {
      return;
    }

    startCheckoutFromCart();
    navigate('/checkout');
  };

  if (cartItems.length === 0) {
    return (
      <section className="cart-lux-page">
        <div className="container">
          <div className="cart-empty-state">
            <p className="cart-hero-kicker">Trải nghiệm mua sắm cao cấp</p>
            <h2>Giỏ hàng của bạn đang trống</h2>
            <p>
              Khám phá bộ sưu tập flagship và dịch vụ chăm sóc khách hàng cao cấp cho mọi thương hiệu.
            </p>
            <Link to="/phones" className="cart-primary-btn">
              Mua sắm ngay
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="cart-lux-page">
      <div className="container">
        <header className="cart-lux-hero">
          <p className="cart-hero-kicker">Trải nghiệm mua sắm cao cấp</p>
          <h1>Giỏ hàng của bạn</h1>
          <p>
            Tận hưởng trải nghiệm mua sắm tinh tế với chính sách giao nhanh, đổi trả linh hoạt
            và hỗ trợ kỹ thuật 1:1 từ chuyên gia.
          </p>

          <div className="cart-hero-stats">
            <article>
              <strong>{itemCount}</strong>
              <span>Sản phẩm đã chọn</span>
            </article>
            <article>
              <strong>24h</strong>
              <span>Giao hàng nội thành</span>
            </article>
            <article>
              <strong>VIP</strong>
              <span>Hỗ trợ cài đặt tận nơi</span>
            </article>
          </div>
        </header>

        <div className="cart-lux-layout">
          <div className="cart-list-panel">
            <div className="cart-list-header">
              <span>{itemCount} sản phẩm</span>
              <Link to="/phones">Thêm sản phẩm</Link>
            </div>

            <div className="cart-list">
              {cartItems.map((item) => {
                const detailPath = item.detailPath || `/product/${item.productId}`;
                const variantText = `${item.storageLabel || 'Phiên bản tiêu chuẩn'} | ${item.colorName || 'Màu mặc định'}`;

                return (
                  <article className="cart-lux-item" key={item.cartItemId}>
                    <Link to={detailPath} className="cart-item-image">
                      <img src={item.imageUrl} alt={item.name} />
                    </Link>

                    <div className="cart-item-content">
                      <Link to={detailPath} className="cart-item-name">
                        {item.name}
                      </Link>
                      <p className="cart-item-variant">{variantText}</p>

                      <div className="cart-item-tags">
                        <span>Bảo hành chính hãng 12 tháng</span>
                        <span>Miễn phí thiết lập ban đầu</span>
                        {normalizeStockQuantity(item.stock) != null && (
                          <span className={`cart-stock-chip ${normalizeStockQuantity(item.stock) <= 0 ? 'danger' : ''}`}>
                            {normalizeStockQuantity(item.stock) <= 0
                              ? 'Hết hàng'
                              : `Còn ${normalizeStockQuantity(item.stock)} sản phẩm`}
                          </span>
                        )}
                      </div>

                      <div className="cart-item-actions">
                        <div className="cart-qty-control">
                          <button
                            type="button"
                            aria-label={`Giảm số lượng ${item.name}`}
                            onClick={() => updateCartItemQuantity(item.cartItemId, Number(item.qty || 1) - 1)}
                          >
                            -
                          </button>
                          <input type="text" value={item.qty} readOnly />
                          <button
                            type="button"
                            aria-label={`Tăng số lượng ${item.name}`}
                            onClick={() => updateCartItemQuantity(item.cartItemId, Number(item.qty || 1) + 1)}
                          >
                            +
                          </button>
                        </div>

                        <button
                          type="button"
                          className="cart-remove-btn"
                          onClick={() => removeFromCart(item.cartItemId)}
                        >
                          Xóa
                        </button>
                      </div>
                    </div>

                    <div className="cart-item-pricing">
                      <p className="cart-unit-price">Đơn giá {formatPrice(item.price)}</p>
                      <p className="cart-line-total">{formatPrice(item.price * item.qty)}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          <aside className="cart-sidebar">
            <div className="cart-summary-card">
              <h2>Tóm tắt đơn hàng</h2>

              <div className="cart-voucher-row">
                <input type="text" placeholder="Nhập mã ưu đãi Premier" />
                <button type="button">Áp dụng</button>
              </div>

              <div className="cart-summary-row">
                <span>Tạm tính ({itemCount} SP)</span>
                <strong>{formatPrice(subtotal)}</strong>
              </div>
              <div className="cart-summary-row">
                <span>Phí giao hàng</span>
                <strong>{shippingFee === 0 ? 'Miễn phí' : formatPrice(shippingFee)}</strong>
              </div>
              <div className="cart-summary-row saving">
                <span>Ưu đãi thành viên</span>
                <strong>-{formatPrice(memberSaving)}</strong>
              </div>

              <div className="cart-progress-block">
                <div className="cart-progress-track">
                  <span style={{ width: `${shippingProgress}%` }} />
                </div>
                <p>
                  {amountToFreeShipping > 0
                    ? `Mua thêm ${formatPrice(amountToFreeShipping)} để miễn phí vận chuyển.`
                    : 'Bạn đã đủ điều kiện miễn phí vận chuyển toàn quốc.'}
                </p>
              </div>

              <div className="cart-summary-row final">
                <span>Tổng thanh toán</span>
                <strong>{formatPrice(finalAmount)}</strong>
              </div>

              {cartStockIssue && (
                <div className="cart-stock-alert" role="alert">
                  {formatStockIssueMessage(cartStockIssue)}
                </div>
              )}

              <button type="button" className="cart-primary-btn" onClick={handleCheckoutFromCart} disabled={Boolean(cartStockIssue)}>
                {cartStockIssue ? 'Kiểm tra lại tồn kho' : 'Tiến hành thanh toán'}
              </button>

              <p className="cart-note">
                Thanh toán được bảo mật bởi Samsung Knox và cổng đối tác PCI DSS.
              </p>
            </div>

            <div className="cart-benefits-card">
              <h3>Đặc quyền Premier</h3>
              <ul>
                <li>Giao hàng hẹn giờ và hỗ trợ kích hoạt tại nhà.</li>
                <li>Thu cũ đổi mới với ưu đãi lên đến 8.000.000đ.</li>
                <li>Tư vấn kỹ thuật cá nhân trong 30 ngày đầu.</li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
