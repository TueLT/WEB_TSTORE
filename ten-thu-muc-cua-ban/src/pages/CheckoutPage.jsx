import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { createOrder, getProductById } from '../services/api';
import useCartStore from '../store/useCartStore';
import {
  findStockIssue,
  formatStockIssueMessage,
} from '../utils/stockAvailability';
import '../styles/_checkout-page.scss';

const SHIPPING_FEE = 39000;
const BANK_QR_IMAGE_SRC = import.meta.env.VITE_BANK_QR_IMAGE || '/images/payment/bank-qr.png';
const BANK_NAME = import.meta.env.VITE_BANK_NAME || 'Ngân hàng của bạn';
const BANK_ACCOUNT_NAME = import.meta.env.VITE_BANK_ACCOUNT_NAME || 'TSTORE';
const BANK_ACCOUNT_NUMBER = import.meta.env.VITE_BANK_ACCOUNT_NUMBER || 'Theo mã QR';

const formatPrice = (price) =>
  new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(price);

const clearFieldValidationMessage = (event) => {
  event.currentTarget.setCustomValidity('');
};

const setRequiredValidationMessage = (message) => (event) => {
  event.currentTarget.setCustomValidity(message);
};

const paymentOptions = [
  {
    id: 'cod',
    icon: '💵',
    title: 'Thanh toán khi nhận hàng',
    subtitle: 'Thanh toán tiền mặt hoặc quẹt thẻ khi nhận hàng.',
  },
  {
    id: 'bank',
    icon: '🏦',
    title: 'Chuyển khoản ngân hàng',
    subtitle: 'Nhận mã QR chuyển khoản ngay sau khi xác nhận đơn.',
  },
  {
    id: 'ewallet',
    icon: '📱',
    title: 'Ví điện tử',
    subtitle: 'Hỗ trợ MoMo, ZaloPay, VNPay và Apple Pay.',
  },
];

const ensureLatestStockAvailability = async (items = []) => {
  const snapshotIssue = findStockIssue(items);
  if (snapshotIssue) {
    throw new Error(formatStockIssueMessage(snapshotIssue));
  }

  const productIds = [...new Set(items.map((item) => String(item.productId || '').trim()).filter(Boolean))];
  const productEntries = await Promise.all(
    productIds.map(async (productId) => {
      const product = await getProductById(productId);
      return [productId, product];
    })
  );
  const latestStockIssue = findStockIssue(items, new Map(productEntries));

  if (latestStockIssue) {
    throw new Error(formatStockIssueMessage(latestStockIssue));
  }
};

export default function CheckoutPage() {
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [orderSuccessMessage, setOrderSuccessMessage] = useState('');
  const [orderErrorMessage, setOrderErrorMessage] = useState('');
  const [completedOrder, setCompletedOrder] = useState(null);
  const [bankQrImageFailed, setBankQrImageFailed] = useState(false);

  const checkoutItems = useCartStore((state) => state.checkoutItems);
  const cartItems = useCartStore((state) => state.cartItems);
  const checkoutSource = useCartStore((state) => state.checkoutSource);
  const consumeCheckoutSuccess = useCartStore((state) => state.consumeCheckoutSuccess);

  const liveCheckoutItems = checkoutItems.length > 0 ? checkoutItems : cartItems;
  const displayItems = completedOrder?.items?.length ? completedOrder.items : liveCheckoutItems;

  const itemCount = useMemo(
    () => displayItems.reduce((sum, item) => sum + Number(item.qty || 0), 0),
    [displayItems]
  );

  const subtotal = useMemo(
    () => displayItems.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.qty || 0), 0),
    [displayItems]
  );

  const shippingFee = subtotal > 5000000 ? 0 : SHIPPING_FEE;
  const memberSaving = Math.round(subtotal * 0.04);
  const finalAmount = Math.max(0, subtotal + shippingFee - memberSaving);

  const showBankQr = completedOrder?.paymentMethod === 'bank';
  const showDeliverySuccess = completedOrder?.paymentMethod === 'cod';
  const transferContent = completedOrder ? `TSTORE ${completedOrder.code}` : 'TSTORE';
  const checkoutTitle =
    (completedOrder?.source || checkoutSource) === 'buy-now' ? 'Thanh toán nhanh' : 'Thanh toán đơn hàng';
  const checkoutStockIssue = useMemo(
    () => (completedOrder ? null : findStockIssue(displayItems)),
    [completedOrder, displayItems]
  );

  const handlePlaceOrder = async (event) => {
    event.preventDefault();

    if (!displayItems.length || completedOrder) {
      return;
    }

    if (checkoutStockIssue) {
      setOrderErrorMessage(formatStockIssueMessage(checkoutStockIssue));
      return;
    }

    const formData = new FormData(event.currentTarget);
    const orderPayload = {
      customer: {
        fullName: String(formData.get('fullName') || '').trim(),
        phone: String(formData.get('phone') || '').trim(),
        address: String(formData.get('address') || '').trim(),
        note: String(formData.get('note') || '').trim(),
      },
      paymentMethod,
      source: checkoutSource,
      items: displayItems.map((item) => ({ ...item })),
    };

    setIsPlacingOrder(true);
    setOrderSuccessMessage('');
    setOrderErrorMessage('');

    try {
      await ensureLatestStockAvailability(displayItems);
      const orderResponse = await createOrder(orderPayload);
      const createdOrder = orderResponse?.order || null;

      if (!createdOrder) {
        throw new Error('Không nhận được dữ liệu đơn hàng từ server.');
      }

      consumeCheckoutSuccess();
      setCompletedOrder(createdOrder);
      setOrderSuccessMessage(
        paymentMethod === 'bank'
          ? `Đơn hàng #${createdOrder.code} đã được lưu. Vui lòng quét mã QR bên dưới để chuyển khoản.`
          : paymentMethod === 'cod'
            ? `Kiện hàng đã được xác nhận và sẽ sớm được vận chuyển với bạn. Mã đơn hàng: #${createdOrder.code}.`
            : `Đã đặt hàng thành công! Mã đơn hàng của bạn là #${createdOrder.code}.`
      );
    } catch (error) {
      setOrderErrorMessage(
        error?.response?.data?.message ||
        error?.message ||
        'Không thể lưu đơn hàng. Vui lòng kiểm tra backend và thử lại.'
      );
    } finally {
      setIsPlacingOrder(false);
    }
  };

  if (!displayItems.length) {
    return (
      <section className="checkout-lux-page">
        <div className="container">
          <div className="checkout-empty-state">
            <p className="checkout-kicker">Luxury Checkout</p>
            <h1>Chưa có sản phẩm để thanh toán</h1>
            <p>Vui lòng thêm sản phẩm vào giỏ hàng hoặc chọn Mua ngay từ trang chi tiết sản phẩm.</p>
            <div className="checkout-empty-actions">
              <Link to="/phones" className="checkout-primary-btn">Xem điện thoại</Link>
              <Link to="/cart" className="checkout-secondary-btn">Mở giỏ hàng</Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (showDeliverySuccess) {
    return (
      <section className="checkout-lux-page checkout-delivery-page">
        <div className="container">
          <div className="checkout-delivery-success" role="status" aria-live="polite">
            <div className="delivery-illustration" aria-hidden="true">
              <div className="delivery-road" />
              <div className="delivery-rider">
                <span className="rider-head" />
                <span className="rider-body" />
                <span className="rider-box" />
                <span className="rider-bike" />
                <span className="rider-wheel rider-wheel-front" />
                <span className="rider-wheel rider-wheel-back" />
              </div>
            </div>

            <p className="checkout-kicker">Đặt hàng thành công</p>
            <h1>Kiện hàng đã được vận chuyển và sẽ sớm đến với bạn.</h1>
            <p className="delivery-success-copy">
              TSTORE đã ghi nhận đơn hàng <strong>#{completedOrder.code}</strong>. Nhân viên sẽ liên hệ nếu cần xác nhận thêm thông tin giao hàng.
            </p>

            <div className="delivery-success-summary">
              <div>
                <span>Mã đơn hàng</span>
                <strong>#{completedOrder.code}</strong>
              </div>
              <div>
                <span>Thanh toán</span>
                <strong>Khi nhận hàng</strong>
              </div>
              <div>
                <span>Tổng tiền</span>
                <strong>{formatPrice(completedOrder.amount)}</strong>
              </div>
            </div>

            <div className="checkout-empty-actions">
              <Link to="/" className="checkout-primary-btn">Về trang chủ</Link>
              <Link to="/phones" className="checkout-secondary-btn">Tiếp tục mua sắm</Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="checkout-lux-page">
      <div className="container">
        <header className="checkout-hero">
          <div className="checkout-breadcrumb">
            <Link to="/cart">Giỏ hàng</Link>
            <span>/</span>
            <strong>Thanh toán</strong>
          </div>
          <p className="checkout-kicker">Luxury Checkout</p>
          <h1>{checkoutTitle}</h1>
          <p>
            Xác nhận thông tin giao hàng và hoàn tất đơn mua một cách nhanh chóng, an toàn,
            minh bạch từng khoản chi phí.
          </p>
        </header>

        <div className="checkout-trust-strip" aria-label="Checkout benefits">
          <span>Giao hàng miễn phí từ 5 triệu</span>
          <span>Thanh toán bảo mật</span>
          <span>Đổi trả minh bạch</span>
        </div>

        {orderSuccessMessage && (
          <div className="checkout-success-banner" role="status" aria-live="polite">
            {orderSuccessMessage}
          </div>
        )}

        {orderErrorMessage && (
          <div className="checkout-error-banner" role="alert">
            {orderErrorMessage}
          </div>
        )}

        {checkoutStockIssue && (
          <div className="checkout-error-banner" role="alert">
            {formatStockIssueMessage(checkoutStockIssue)}
          </div>
        )}

        <form className="checkout-layout" lang="vi" onSubmit={handlePlaceOrder}>
          <div className="checkout-form-section">
            <article className="checkout-card">
              <h2>1. Thông tin người nhận</h2>
              <div className="checkout-form-grid">
                <label>
                  Họ và tên *
                  <input
                    type="text"
                    name="fullName"
                    placeholder="Nhập họ tên người nhận"
                    required
                    autoComplete="name"
                    onInvalid={setRequiredValidationMessage('Vui lòng nhập họ tên người nhận.')}
                    onInput={clearFieldValidationMessage}
                  />
                </label>
                <label>
                  Số điện thoại *
                  <input
                    type="tel"
                    name="phone"
                    placeholder="Nhập số điện thoại"
                    required
                    autoComplete="tel"
                    onInvalid={setRequiredValidationMessage('Vui lòng nhập số điện thoại người nhận.')}
                    onInput={clearFieldValidationMessage}
                  />
                </label>
                <label className="full-row">
                  Địa chỉ nhận hàng *
                  <input
                    type="text"
                    name="address"
                    placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành phố"
                    required
                    autoComplete="street-address"
                    onInvalid={setRequiredValidationMessage('Vui lòng nhập địa chỉ nhận hàng.')}
                    onInput={clearFieldValidationMessage}
                  />
                </label>
                <label className="full-row">
                  Ghi chú đơn hàng
                  <textarea
                    rows={4}
                    name="note"
                    placeholder="Ví dụ: Giao giờ hành chính, gọi trước khi giao..."
                  />
                </label>
              </div>
            </article>

            <article className="checkout-card">
              <h2>2. Phương thức thanh toán</h2>
              <div className="checkout-payment-list">
                {paymentOptions.map((option) => (
                  <label
                    key={option.id}
                    className={`checkout-payment-item ${paymentMethod === option.id ? 'active' : ''}`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={option.id}
                      checked={paymentMethod === option.id}
                      disabled={Boolean(completedOrder)}
                      onChange={(event) => setPaymentMethod(event.target.value)}
                    />
                    <div className="checkout-payment-content">
                      <span className="payment-icon">{option.icon}</span>
                      <div>
                        <strong>{option.title}</strong>
                        <p>{option.subtitle}</p>
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            </article>
          </div>

          <aside className="checkout-summary-section">
            <div className="checkout-summary-card">
              <h3>Đơn hàng của bạn</h3>

              <div className="checkout-order-items">
                {displayItems.map((item) => (
                  <article className="checkout-mini-item" key={item.cartItemId}>
                    <div className="checkout-mini-img">
                      <img src={item.imageUrl} alt={item.name} />
                      <span className="qty-badge">{item.qty}</span>
                    </div>
                    <div className="checkout-mini-info">
                      <p>{item.name}</p>
                      <span>{item.storageLabel} | {item.colorName}</span>
                      <strong>{formatPrice(item.price * item.qty)}</strong>
                    </div>
                  </article>
                ))}
              </div>

              <div className="checkout-summary-calc">
                <div className="row">
                  <span>Tạm tính ({itemCount} SP)</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                <div className="row">
                  <span>Phí vận chuyển</span>
                  <span>{shippingFee === 0 ? 'Miễn phí' : formatPrice(shippingFee)}</span>
                </div>
                <div className="row saving">
                  <span>Ưu đãi thành viên</span>
                  <span>-{formatPrice(memberSaving)}</span>
                </div>
                <div className="row total">
                  <span>Tổng cộng</span>
                  <strong>{formatPrice(finalAmount)}</strong>
                </div>
              </div>

              {showBankQr && (
                <div className="checkout-bank-qr-panel" role="group" aria-label="Mã QR chuyển khoản">
                  <div className="bank-qr-heading">
                    <span>Quét mã QR để chuyển khoản</span>
                    <strong>{formatPrice(completedOrder.amount)}</strong>
                    <p>Nội dung chuyển khoản: <b>{transferContent}</b></p>
                  </div>

                  <div className="bank-qr-body">
                    <div className="bank-qr-frame">
                      {!bankQrImageFailed ? (
                        <img
                          src={BANK_QR_IMAGE_SRC}
                          alt="Mã QR chuyển khoản ngân hàng"
                          onError={() => setBankQrImageFailed(true)}
                        />
                      ) : (
                        <div className="bank-qr-placeholder">
                          <strong>Chưa có ảnh QR</strong>
                          <span>Thêm ảnh tại public/images/payment/bank-qr.png hoặc cấu hình VITE_BANK_QR_IMAGE.</span>
                        </div>
                      )}
                    </div>

                    <dl className="bank-transfer-info">
                      <div>
                        <dt>Ngân hàng</dt>
                        <dd>{BANK_NAME}</dd>
                      </div>
                      <div>
                        <dt>Chủ tài khoản</dt>
                        <dd>{BANK_ACCOUNT_NAME}</dd>
                      </div>
                      <div>
                        <dt>Số tài khoản</dt>
                        <dd>{BANK_ACCOUNT_NUMBER}</dd>
                      </div>
                      <div>
                        <dt>Mã đơn</dt>
                        <dd>#{completedOrder.code}</dd>
                      </div>
                    </dl>
                  </div>
                </div>
              )}

              <button type="submit" className="checkout-primary-btn" disabled={isPlacingOrder || Boolean(completedOrder) || Boolean(checkoutStockIssue)}>
                {checkoutStockIssue ? 'Kiểm tra lại tồn kho' : isPlacingOrder ? 'Đang xử lý...' : showBankQr ? 'Đã tạo mã QR' : 'Xác nhận đặt hàng'}
              </button>

              <p className="checkout-note">
                Bằng cách đặt hàng, bạn đồng ý với Điều khoản sử dụng và Chính sách bảo mật của cửa hàng.
              </p>
            </div>
          </aside>
        </form>
      </div>
    </section>
  );
}
