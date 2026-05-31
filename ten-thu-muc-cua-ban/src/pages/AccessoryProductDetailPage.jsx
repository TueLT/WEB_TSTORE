import React, { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import {
  GENERATED_ACCESSORIES,
  GENERATED_ACCESSORIES_MAP,
  ACCESSORY_CATEGORIES,
} from '../data/AccessoryCatalog';
import { createProductReview, getProductById, getProductReviews } from '../services/api';
import useAuthStore from '../store/useAuthStore';
import useCartStore from '../store/useCartStore';
import LoginToast from '../components/LoginToast';
import { trackProductView } from '../utils/recommendationBehavior';
import {
  isAccessoryCategory,
  normalizeRemoteAccessoryProduct,
} from '../utils/catalogProductHelpers';
import '../styles/main.scss';

const normalizeText = (value = '') =>
  String(value)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();

const formatVnd = (value = 0) => `${Number(value || 0).toLocaleString('vi-VN')} VND`;

const getStatusLabel = (product) => {
  const normalizedStatus = normalizeText(product?.status || '');
  if (normalizedStatus.includes('het')) return 'Hết hàng';
  if (normalizedStatus.includes('sap')) return 'Sắp hết';
  if (typeof product?.stock === 'number') {
    if (product.stock <= 0) return 'Hết hàng';
    if (product.stock <= 10) return 'Sắp hết';
  }
  return 'Đang bán';
};

const getStatusTone = (statusLabel) => {
  if (statusLabel === 'Đang bán') return 'ready';
  if (statusLabel === 'Sắp hết') return 'low';
  return 'out';
};

const ACCESSORY_PROMOTIONS = [
  {
    tag: 'Voucher online',
    title: 'Giảm giá đặt online',
    description: 'Giá ưu đãi áp dụng khi đặt hàng qua website và thanh toán trước.',
  },
  {
    tag: 'Freeship',
    title: 'Miễn phí giao hàng toàn quốc',
    description: 'Nhận hàng trong 24 – 72 giờ tùy khu vực.',
  },
  {
    tag: 'Bảo hành',
    title: 'Bảo hành chính hãng 12 tháng',
    description: '1 đổi 1 trong 7 ngày nếu lỗi nhà sản xuất.',
  },
  {
    tag: 'Trả góp 0%',
    title: 'Hỗ trợ trả góp không lãi suất',
    description: 'Nhiều kỳ hạn linh hoạt qua thẻ tín dụng đối tác.',
  },
];

const formatReviewDate = (isoDate) => {
  if (!isoDate) return 'Mới vừa đăng';
  const parsedDate = new Date(isoDate);
  if (Number.isNaN(parsedDate.getTime())) return 'Mới vừa đăng';
  return parsedDate.toLocaleDateString('vi-VN');
};

const renderRatingStars = (rating = 5) => {
  const safe = Math.max(1, Math.min(5, Number(rating) || 5));
  return '★'.repeat(safe) + '☆'.repeat(5 - safe);
};

export default function AccessoryProductDetailPage() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuthStore();
  const addToCart = useCartStore((state) => state.addToCart);
  const startCheckoutFromSingleItem = useCartStore((state) => state.startCheckoutFromSingleItem);

  const staticProduct = GENERATED_ACCESSORIES_MAP[productId] || null;
  const [remoteProduct, setRemoteProduct] = useState(null);
  const [isLoadingProduct, setIsLoadingProduct] = useState(!staticProduct);
  const product = staticProduct || remoteProduct;
  const catMeta = useMemo(
    () => product ? (ACCESSORY_CATEGORIES.find((c) => c.slug === product.accSlug) || { name: 'Phụ kiện' }) : null,
    [product]
  );

  const relatedProducts = useMemo(
    () => product
      ? GENERATED_ACCESSORIES.filter((a) => a.accSlug === product.accSlug && a.id !== product.id).slice(0, 4)
      : [],
    [product]
  );

  const [selectedStorageId, setSelectedStorageId] = useState('');
  const [selectedColorId, setSelectedColorId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [reviews, setReviews] = useState([]);
  const [reviewForm, setReviewForm] = useState({ name: '', rating: '5', comment: '' });
  const [reviewError, setReviewError] = useState('');
  const [reviewLoadError, setReviewLoadError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState('');
  const [isLoadingReviews, setIsLoadingReviews] = useState(false);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [purchaseMessage, setPurchaseMessage] = useState('');
  const [showLoginToast, setShowLoginToast] = useState(false);

  useEffect(() => {
    if (staticProduct) {
      setRemoteProduct(null);
      setIsLoadingProduct(false);
      return undefined;
    }

    let active = true;
    setIsLoadingProduct(true);

    getProductById(productId)
      .then((response) => {
        if (!active) return;

        setRemoteProduct(
          isAccessoryCategory(response?.category)
            ? normalizeRemoteAccessoryProduct(response)
            : null
        );
      })
      .catch(() => {
        if (active) setRemoteProduct(null);
      })
      .finally(() => {
        if (active) setIsLoadingProduct(false);
      });

    return () => {
      active = false;
    };
  }, [productId, staticProduct]);

  useEffect(() => {
    if (product?.id) {
      trackProductView(product);
    }
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    window.scrollTo({ top: 0, behavior: 'auto' });
    setSelectedStorageId(product.storages?.[0]?.id || '');
    setSelectedColorId(product.colors?.[0]?.id || '');
    setQuantity(1);
    setReviewForm({ name: '', rating: '5', comment: '' });
    setReviewError('');
    setReviewLoadError('');
    setReviewSuccess('');
    setPurchaseMessage('');
  }, [product]);

  useEffect(() => {
    if (!isAuthenticated || !user?.fullName) return;
    setReviewForm((prev) => ({ ...prev, name: prev.name || user.fullName }));
  }, [isAuthenticated, user?.fullName]);

  const selectedStorage = useMemo(
    () => product?.storages?.find((s) => s.id === selectedStorageId) || product?.storages?.[0] || null,
    [product, selectedStorageId]
  );
  const selectedColor = useMemo(
    () => product?.colors?.find((c) => c.id === selectedColorId) || product?.colors?.[0] || null,
    [product, selectedColorId]
  );
  const imageUrl = useMemo(
    () => selectedColor?.images?.[0] || product?.imageUrl || `https://placehold.co/520x520/f1f4fb/1d2b46?text=${encodeURIComponent(product?.name || '')}`,
    [product, selectedColor]
  );

  const statusLabel = useMemo(() => (product ? getStatusLabel(product) : 'Đang cập nhật'), [product]);
  const subtotal = useMemo(() => (selectedStorage?.price || product?.priceBase || 0) * quantity, [product, quantity, selectedStorage]);

  const technicalSpecs = useMemo(() => {
    if (!product) return [];
    return [
      { label: 'Thương hiệu', value: product.brand || 'Samsung' },
      { label: 'Dòng sản phẩm', value: product.series || 'Phụ kiện' },
      { label: 'Phiên bản', value: selectedStorage?.label || 'Tiêu chuẩn' },
      { label: 'Màu sắc đang chọn', value: selectedColor?.name || 'Mặc định' },
      { label: 'Tình trạng kho', value: typeof product.stock === 'number' ? `${product.stock} sản phẩm` : 'Đang cập nhật' },
      { label: 'Bảo hành', value: '12 tháng chính hãng' },
      { label: 'Ngày mở bán', value: product.releaseDate || 'Đang cập nhật' },
      { label: 'Mã SKU', value: product.sku || 'Đang cập nhật' },
      { label: 'Xuất xứ', value: 'Chính hãng phân phối' },
    ];
  }, [product, selectedStorage, selectedColor]);

  const heroHighlights = useMemo(() => {
    if (!product) return [];
    return [
      `Phiên bản: ${selectedStorage?.label || 'Tiêu chuẩn'}`,
      `Màu: ${selectedColor?.name || 'Mặc định'}`,
      `Giá từ: ${formatVnd(product.priceBase)}`,
      `Bảo hành: 12 tháng`,
    ];
  }, [product, selectedStorage, selectedColor]);

  const averageRating = useMemo(() => {
    if (!reviews.length) return '0.0';
    return (reviews.reduce((s, r) => s + Number(r.rating || 0), 0) / reviews.length).toFixed(1);
  }, [reviews]);

  const ratingBreakdown = useMemo(
    () =>
      [5, 4, 3, 2, 1].map((score) => {
        const count = reviews.filter((r) => Number(r.rating) === score).length;
        return { score, count, percent: reviews.length > 0 ? Math.round((count / reviews.length) * 100) : 0 };
      }),
    [reviews]
  );

  useEffect(() => {
    if (!product) { setReviews([]); return; }
    let active = true;
    setIsLoadingReviews(true);
    getProductReviews(product.id)
      .then((res) => { if (active) setReviews(Array.isArray(res?.reviews) ? res.reviews : []); })
      .catch(() => { if (active) { setReviews([]); setReviewLoadError('Không thể tải đánh giá.'); } })
      .finally(() => { if (active) setIsLoadingReviews(false); });
    return () => { active = false; };
  }, [product]);

  useEffect(() => {
    if (!reviewSuccess) return;
    const t = window.setTimeout(() => setReviewSuccess(''), 2500);
    return () => window.clearTimeout(t);
  }, [reviewSuccess]);

  useEffect(() => {
    if (!purchaseMessage) return;
    const t = window.setTimeout(() => setPurchaseMessage(''), 2500);
    return () => window.clearTimeout(t);
  }, [purchaseMessage]);

  const currentProductStock = Number(product?.stock || 0);
  const isProductOutOfStock = currentProductStock <= 0;
  const maxPurchasableQty = isProductOutOfStock ? 1 : Math.min(10, currentProductStock);

  const buildCheckoutItem = (qty = 1) => ({
    productId: product.id,
    name: product.name,
    brand: product.brand,
    series: product.series || '',
    category: product.category || product.accSlug || 'Phụ kiện',
    imageUrl: imageUrl || product.imageUrl || '',
    detailPath: `/accessories/detail/${product.id}`,
    storageId: selectedStorage?.id || 'standard',
    storageLabel: selectedStorage?.label || 'Phiên bản tiêu chuẩn',
    colorId: selectedColor?.id || 'default',
    colorName: selectedColor?.name || 'Màu mặc định',
    sku: product.sku || '',
    price: Number(selectedStorage?.price || product.priceBase || 0),
    stock: currentProductStock,
    qty,
  });

  const handleAddToCart = () => {
    if (!product) return;
    if (!isAuthenticated) { setShowLoginToast(true); return; }
    if (isProductOutOfStock) { setPurchaseMessage(`${product.name} hiện đã hết hàng.`); return; }
    addToCart(buildCheckoutItem(quantity));
    setPurchaseMessage(`Đã thêm ${product.name} vào giỏ hàng.`);
  };

  const handleBuyNow = () => {
    if (!product) return;
    if (!isAuthenticated) { setShowLoginToast(true); return; }
    if (isProductOutOfStock) { setPurchaseMessage(`${product.name} hiện đã hết hàng.`); return; }
    startCheckoutFromSingleItem(buildCheckoutItem(quantity));
    navigate('/checkout');
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!product || !isAuthenticated) { setReviewError('Bạn cần đăng nhập để gửi đánh giá.'); return; }
    const reviewerName = (user?.fullName || reviewForm.name || '').trim();
    const reviewComment = reviewForm.comment.trim();
    const ratingValue = Number(reviewForm.rating);
    if (reviewerName.length < 2) { setReviewError('Vui lòng nhập tên tối thiểu 2 ký tự.'); return; }
    if (!Number.isFinite(ratingValue) || ratingValue < 1 || ratingValue > 5) { setReviewError('Số sao không hợp lệ.'); return; }
    setIsSubmittingReview(true);
    setReviewError('');
    try {
      const res = await createProductReview(product.id, { name: reviewerName, rating: ratingValue, comment: reviewComment });
      if (res?.review) {
        setReviews((prev) => [res.review, ...prev.filter((r) => r.id !== res.review.id)]);
      }
      setReviewForm({ name: reviewerName, rating: '5', comment: '' });
      setReviewSuccess('Cảm ơn bạn đã gửi đánh giá!');
    } catch {
      setReviewError('Không thể gửi đánh giá lúc này.');
    } finally {
      setIsSubmittingReview(false);
    }
  };

  if (isLoadingProduct) {
    return <div className="state-card" style={{ margin: '120px auto', maxWidth: 720 }}>Dang tai san pham...</div>;
  }

  if (!product) return <Navigate to="/accessories" replace />;

  return (
    <div className="brand-phone-detail-page">
      <LoginToast
        visible={showLoginToast}
        message="Bạn phải đăng nhập mới thêm vào giỏ / mua hàng!"
        onClose={() => setShowLoginToast(false)}
      />

      {/* ────── HERO ────── */}
      <section className="brand-detail-hero">
        <div className="container">
          <div className="brand-detail-hero-shell">
            <div className="brand-detail-breadcrumb">
              <Link to="/accessories">Phụ kiện</Link>
              <span>/</span>
              <Link to={`/accessories/${product.accSlug}`}>{catMeta?.name}</Link>
              <span>/</span>
              <strong>{product.name}</strong>
            </div>

            <p className="brand-detail-kicker">CHÍNH HÃNG · BẢO HÀNH 12 THÁNG</p>
            <h1>{product.name}</h1>
            <p className="brand-detail-subtitle">
              {catMeta?.name} · {product.brand}. Chọn phiên bản và màu sắc phù hợp để đặt hàng ngay.
            </p>

            <div className="brand-hero-highlights">
              {heroHighlights.map((highlight) => (
                <span key={highlight}>{highlight}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ────── MAIN LAYOUT ────── */}
      <div className="container brand-detail-layout">
        {/* Product Image Card */}
        <section className="phone-showcase-card">
          <span className={`status-chip status-chip--${getStatusTone(statusLabel)}`}>{statusLabel}</span>
          <div className="showcase-image-wrap">
            <img
              src={imageUrl}
              alt={product.name}
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = `https://placehold.co/520x520/f1f4fb/1d2b46?text=${encodeURIComponent(product.name)}`;
              }}
            />
          </div>
          <div className="showcase-note">SKU: {product.sku || 'Đang cập nhật'}</div>
        </section>

        {/* Config / Purchase Card */}
        <section className="phone-config-card">
          <div className="config-head">
            <span className="brand-pill">{product.brand}</span>
            <p className="base-price">Từ {formatVnd(product.priceBase)}</p>
          </div>

          <h2>{product.name}</h2>

          <ul className="feature-stack">
            {product.features?.map((feature) => <li key={feature}>{feature}</li>)}
          </ul>

          {product.storages && product.storages.length > 0 && (
            <div className="option-block">
              <h3>Phiên bản</h3>
              <div className="option-grid">
                {product.storages.map((storage) => (
                  <button
                    key={storage.id}
                    type="button"
                    className={`option-card ${selectedStorage?.id === storage.id ? 'active' : ''}`}
                    onClick={() => setSelectedStorageId(storage.id)}
                  >
                    <span>{storage.label}</span>
                    <strong>{formatVnd(storage.price)}</strong>
                  </button>
                ))}
              </div>
            </div>
          )}

          {product.colors && product.colors.length > 0 && (
            <div className="option-block">
              <h3>Màu sắc</h3>
              <div className="color-row">
                {product.colors.map((color) => (
                  <button
                    key={color.id}
                    type="button"
                    className={`color-dot ${selectedColor?.id === color.id ? 'active' : ''}`}
                    style={{ backgroundColor: color.hex }}
                    title={color.name}
                    aria-label={color.name}
                    onClick={() => setSelectedColorId(color.id)}
                  />
                ))}
              </div>
              <p className="selected-color">Đang chọn: {selectedColor?.name || 'Mặc định'}</p>
            </div>
          )}

          <div className="purchase-panel">
            <label>
              Số lượng
              <input
                type="number"
                min={1}
                max={maxPurchasableQty}
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Math.min(maxPurchasableQty, Number(e.target.value) || 1)))}
              />
            </label>

            <div className="purchase-price">
              <span>Tạm tính</span>
              <strong>{formatVnd(subtotal)}</strong>
            </div>

            <div className="purchase-actions">
              <button type="button" className="btn-primary" onClick={handleBuyNow} disabled={isProductOutOfStock}>Mua ngay</button>
              <button type="button" className="btn-secondary" onClick={handleAddToCart} disabled={isProductOutOfStock}>
                {isProductOutOfStock ? 'Hết hàng' : 'Thêm vào giỏ'}
              </button>
            </div>

            {purchaseMessage && <p className="purchase-message" role="status" aria-live="polite">{purchaseMessage}</p>}
          </div>
        </section>
      </div>

      {/* ────── TECHNICAL SPECS + PROMOTIONS ────── */}
      <section className="container detail-enrichment-grid">
        <article className="detail-pane">
          <div className="pane-head">
            <h3>Thông số sản phẩm</h3>
            <p>Thông tin đầy đủ về phiên bản bạn đang chọn</p>
          </div>
          <div className="spec-list-grid">
            {technicalSpecs.map((spec) => (
              <div className="spec-row" key={spec.label}>
                <span>{spec.label}</span>
                <strong>{spec.value}</strong>
              </div>
            ))}
          </div>
        </article>

        <article className="detail-pane">
          <div className="pane-head">
            <h3>Khuyến mãi hiện có</h3>
            <p>Ưu đãi áp dụng khi mua online</p>
          </div>
          <div className="promo-list">
            {ACCESSORY_PROMOTIONS.map((promo) => (
              <article className="promo-item" key={promo.tag}>
                <span className="promo-tag">{promo.tag}</span>
                <h4>{promo.title}</h4>
                <p>{promo.description}</p>
              </article>
            ))}
          </div>
        </article>
      </section>

      {/* ────── BOX CONTENTS ────── */}
      <section className="container brand-spec-grid">
        <article className="spec-card">
          <h3>Hộp sản phẩm bao gồm</h3>
          <ul>
            {(product.boxContents || []).map((item) => <li key={item}>{item}</li>)}
          </ul>
          {product.disclaimer && <p style={{ marginTop: 8, fontSize: '0.85em', opacity: 0.7 }}>{product.disclaimer}</p>}
        </article>

        <article className="spec-card">
          <h3>Chính sách mua hàng</h3>
          <p>Giao hàng nhanh 24–72h · Đổi trả 7 ngày · Bảo hành 12 tháng chính hãng · Hỗ trợ trả góp 0%.</p>
        </article>

        {relatedProducts.length > 0 && (
          <article className="spec-card spec-card--wide">
            <h3>Sản phẩm liên quan</h3>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 12 }}>
              {relatedProducts.map((p) => (
                <Link
                  key={p.id}
                  to={`/accessories/detail/${p.id}`}
                  style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, textDecoration: 'none', color: 'inherit', width: 100 }}
                >
                  <img src={p.imageUrl} alt={p.name} style={{ width: 80, height: 80, objectFit: 'contain', borderRadius: 8 }} onError={(e) => { e.target.src = `https://placehold.co/80x80/e9edf5/1a2238?text=${encodeURIComponent(p.name)}`; }} />
                  <span style={{ fontSize: '0.8em', textAlign: 'center' }}>{p.name}</span>
                </Link>
              ))}
            </div>
          </article>
        )}
      </section>

      {/* ────── REVIEWS ────── */}
      <section className="container product-review-section">
        <div className="review-shell">
          <div className="review-header">
            <div>
              <h3>Đánh giá người dùng</h3>
              <p>{reviews.length} đánh giá đã được ghi nhận cho {product.name}</p>
            </div>
            <div className="review-score-wrap">
              <strong>{averageRating}</strong>
              <span>/ 5</span>
            </div>
          </div>

          <div className="review-layout">
            <aside className="review-metrics">
              {ratingBreakdown.map((item) => (
                <div className="rating-row" key={item.score}>
                  <span>{item.score} sao</span>
                  <div className="rating-meter" role="presentation">
                    <i style={{ width: `${item.percent}%` }} />
                  </div>
                  <small>{item.count}</small>
                </div>
              ))}
            </aside>

            <div className="review-content">
              {reviewLoadError && <p className="review-feedback review-feedback--error">{reviewLoadError}</p>}

              {!isAuthenticated && (
                <div className="review-login-note">
                  <p>Bạn cần đăng nhập để gửi đánh giá cho sản phẩm này.</p>
                  <Link to="/login?mode=login">Đăng nhập ngay</Link>
                </div>
              )}

              <form className="review-form" onSubmit={handleReviewSubmit}>
                <div className="form-row">
                  <label>
                    Tên hiển thị
                    <input
                      type="text"
                      value={reviewForm.name}
                      placeholder="Nhập tên của bạn"
                      disabled={!isAuthenticated}
                      onChange={(event) =>
                        setReviewForm((prev) => ({
                          ...prev,
                          name: event.target.value,
                        }))
                      }
                    />
                  </label>

                  <label>
                    Đánh giá
                    <select
                      value={reviewForm.rating}
                      disabled={!isAuthenticated}
                      onChange={(event) =>
                        setReviewForm((prev) => ({
                          ...prev,
                          rating: event.target.value,
                        }))
                      }
                    >
                      <option value="5">5 sao</option>
                      <option value="4">4 sao</option>
                      <option value="3">3 sao</option>
                      <option value="2">2 sao</option>
                      <option value="1">1 sao</option>
                    </select>
                  </label>
                </div>

                <label>
                  Nội dung đánh giá (không bắt buộc)
                  <textarea
                    rows={4}
                    value={reviewForm.comment}
                    placeholder="Bạn có thể để trống và chỉ chấm sao."
                    disabled={!isAuthenticated}
                    onChange={(event) =>
                      setReviewForm((prev) => ({
                        ...prev,
                        comment: event.target.value,
                      }))
                    }
                  />
                </label>

                {reviewError && <p className="review-feedback review-feedback--error">{reviewError}</p>}
                {reviewSuccess && <p className="review-feedback review-feedback--success">{reviewSuccess}</p>}

                <button type="submit" className="review-submit-btn" disabled={!isAuthenticated || isSubmittingReview}>
                  {isSubmittingReview ? 'Đang gửi...' : 'Gửi đánh giá'}
                </button>
              </form>

              <div className="review-list">
                {isLoadingReviews && <p className="review-empty-state">Đang tải đánh giá...</p>}

                {!isLoadingReviews && reviews.length === 0 && (
                  <p className="review-empty-state">Chưa có đánh giá nào. Hãy trở thành người đánh giá đầu tiên.</p>
                )}

                {!isLoadingReviews && reviews.map((reviewItem) => (
                  <article className="review-card" key={reviewItem.id || reviewItem._id}>
                    <div className="review-card-head">
                      <strong>{reviewItem.name}</strong>
                      <span>{formatReviewDate(reviewItem.createdAt)}</span>
                    </div>
                    <p className="review-rating">Đánh giá: {renderRatingStars(reviewItem.rating)} ({reviewItem.rating}/5)</p>
                    {reviewItem.comment && <p className="review-comment">{reviewItem.comment}</p>}
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
