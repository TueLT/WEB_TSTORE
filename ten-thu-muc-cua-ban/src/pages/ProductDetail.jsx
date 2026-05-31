import React, { useState, useEffect, useRef } from 'react';
import { useParams, Navigate, Link, useNavigate } from 'react-router-dom';
import { productsDB } from '../data/Products';
import { GENERATED_BRAND_PHONES_MAP } from '../data/PhoneBrandCatalog';
import { getProductById, getProductPageById } from '../services/api';
import useCartStore from '../store/useCartStore';
import useAuthStore from '../store/useAuthStore';
import { trackProductView } from '../utils/recommendationBehavior';
import '../styles/main.scss';

import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, useGLTF } from '@react-three/drei';

// Import Component con (Trang tính năng)
import FeatureTab from '../components/FeatureTab'; 
import LoginToast from '../components/LoginToast';

import expertAvatar from '../image/Galaxy Z Fold7.avif'; 
import unboxingBgImg from '../image/z fold 7 img.jpg';
import actualSizeImg from '../image/size z fold 7.avif';

// --- HÀM LOAD MÔ HÌNH THẬT ---
function Model({ url, scale, position }) {
  const { scene } = useGLTF(url);
  return <primitive object={scene} scale={scale} position={position} />;
}

const mapProductPageToLegacyShape = (pageData) => {
  if (!pageData) {
    return null;
  }

  const storages = Array.isArray(pageData.storageOptions)
    ? pageData.storageOptions.map((item) => ({
        id: item.id,
        label: item.label,
        price: item.price,
      }))
    : [];

  const colors = Array.isArray(pageData.colorOptions)
    ? pageData.colorOptions.map((item) => ({
        id: item.id,
        name: item.name,
        hex: item.hex,
        images: Array.isArray(item.images) ? item.images : [],
      }))
    : [];

  return {
    id: pageData.id,
    name: pageData.name,
    priceBase: pageData.pricing?.basePrice || storages[0]?.price || 0,
    features: Array.isArray(pageData.headlineFeatures) ? pageData.headlineFeatures : [],
    storages,
    colors,
    sku: pageData.sku || '',
    disclaimer: pageData.unboxing?.disclaimer || '',
    rewardRate: pageData.pricing?.rewardRate || '',
    purchaseOptions: pageData.purchaseOptions || {},
    carePlans: Array.isArray(pageData.carePlans) ? pageData.carePlans : [],
    onlineBenefits: Array.isArray(pageData.onlineBenefits) ? pageData.onlineBenefits : [],
    offers: Array.isArray(pageData.offers) ? pageData.offers : [],
    unboxingItems: Array.isArray(pageData.unboxing?.inTheBox) ? pageData.unboxing.inTheBox : [],
    media: pageData.media || {},
    featureContent: pageData.featureContent || {},
    featureMedia: pageData.featureMedia || {},
    technicalSpecs: pageData.technicalSpecs || {},
  };
};

const mapGenericProductToLegacyShape = (productData) => {
  if (!productData) {
    return null;
  }

  const brandLabel = String(productData.brand || 'Samsung');

  const storages = Array.isArray(productData.storages) && productData.storages.length > 0
    ? productData.storages
    : [{ id: 'standard', label: 'Phiên bản tiêu chuẩn', price: productData.priceBase || productData.price || 0 }];

  const colors = Array.isArray(productData.colors) && productData.colors.length > 0
    ? productData.colors
    : [
        {
          id: 'default',
          name: 'Màu mặc định',
          hex: '#1f1f1f',
          images: productData.imageUrl ? [productData.imageUrl] : [],
        },
      ];

  return {
    id: productData.id,
    brand: productData.brand,
    series: productData.series || '',
    category: productData.category || '',
    name: productData.name,
    priceBase: productData.priceBase || productData.price || 0,
    features: Array.isArray(productData.features) ? productData.features : [],
    storages,
    colors,
    sku: productData.sku || '',
    releaseDate: productData.releaseDate || '',
    stock: Number(productData.stock || 0),
    status: productData.status || '',
    disclaimer: productData.disclaimer || '',
    rewardRate: productData.rewardRate || `Ưu đãi thành viên ${brandLabel}`,
    purchaseOptions: {
      freeShipping: true,
      storePickup: (productData.stock || 0) > 0,
      deliveryEstimate: (productData.stock || 0) > 0 ? 'Giao hàng trong 2 - 5 ngày' : 'Tạm hết hàng',
      ctaLabel: 'Mua ngay',
    },
    carePlans: [],
    onlineBenefits: [],
    offers: [],
    unboxingItems: Array.isArray(productData.boxContents) ? productData.boxContents : [],
    media: {
      heroImage: productData.imageUrl || '',
      actualSizeImage: productData.imageUrl || '',
    },
    featureContent: {},
    featureMedia: {},
    technicalSpecs: {},
  };
};

const getLocalProductById = (productId) => productsDB[productId] || null;

export default function ProductDetail() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const addToCart = useCartStore((state) => state.addToCart);
  const startCheckoutFromSingleItem = useCartStore((state) => state.startCheckoutFromSingleItem);
  const { isAuthenticated } = useAuthStore();
  const generatedBrandProduct = GENERATED_BRAND_PHONES_MAP[productId] || null;
  const generatedFallbackProduct = generatedBrandProduct
    ? mapGenericProductToLegacyShape(generatedBrandProduct)
    : null;
  const shouldRedirectToBrandDetail = Boolean(
    generatedBrandProduct && generatedBrandProduct.brand !== 'samsung'
  );

  const [productData, setProductData] = useState(getLocalProductById(productId) || generatedFallbackProduct);
  const [isLoadingProduct, setIsLoadingProduct] = useState(true);

  // 📍 STATE QUẢN LÝ LUỒNG GIAO DIỆN CHÍNH (buy: Mua hàng, tinh-nang: Tính năng)
  const [activeView, setActiveView] = useState('buy'); 

  // CÁC STATE CŨ CỦA BÁC (GIỮ NGUYÊN 100%)
  const [isChatOpen, setIsChatOpen] = useState(true);
  const [isActualSizeOpen, setIsActualSizeOpen] = useState(true);
  const [isFeaturesOpen, setIsFeaturesOpen] = useState(true); 
  const [selectedStorage, setSelectedStorage] = useState(null);
  const [selectedColor, setSelectedColor] = useState(null);
  const [currentImageIdx, setCurrentImageIdx] = useState(0);
  const [isAtTop, setIsAtTop] = useState(true);
  const [selectedCare, setSelectedCare] = useState('none');
  const [purchaseMessage, setPurchaseMessage] = useState('');
  const [showLoginToast, setShowLoginToast] = useState(false);
  const trackedProductIdRef = useRef('');

  // STATE & REF CHO BĂNG CHUYỀN ƯU ĐÃI
  const benefitsRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  useEffect(() => {
    if (productData?.id && trackedProductIdRef.current !== productData.id) {
      trackProductView(productData);
      trackedProductIdRef.current = productData.id;
    }
  }, [productData?.id, productData]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [productId]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [activeView]);

  useEffect(() => {
    if (!purchaseMessage) {
      return undefined;
    }

    const timer = window.setTimeout(() => {
      setPurchaseMessage('');
    }, 2500);

    return () => {
      window.clearTimeout(timer);
    };
  }, [purchaseMessage]);

  const handleBenefitsScroll = () => {
    if (benefitsRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = benefitsRef.current;
      setCanScrollLeft(scrollLeft > 2);
      setCanScrollRight(Math.ceil(scrollLeft + clientWidth) < scrollWidth - 2);
    }
  };

  useEffect(() => {
    const carousel = benefitsRef.current;
    if (carousel) {
      carousel.addEventListener('scroll', handleBenefitsScroll);
      handleBenefitsScroll();
    }
    return () => carousel?.removeEventListener('scroll', handleBenefitsScroll);
  }, []);

  const scrollBenefits = (direction) => {
    if (benefitsRef.current) {
      const scrollAmount = 320;
      benefitsRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  useEffect(() => {
    let isMounted = true;
    const localProductData = getLocalProductById(productId) || generatedFallbackProduct;

    setProductData(localProductData);
    setIsLoadingProduct(true);

    const loadProductData = async () => {
      let resolvedProductData = localProductData;
      let hasDedicatedProductPage = false;

      try {
        const pageResponse = await getProductPageById(productId);
        const normalizedPage = mapProductPageToLegacyShape(pageResponse);

        if (normalizedPage) {
          resolvedProductData = normalizedPage;
          hasDedicatedProductPage = true;
        }
      } catch {
        hasDedicatedProductPage = false;
      }

      if (!hasDedicatedProductPage) {
        try {
          const productResponse = await getProductById(productId);
          const normalizedProduct = mapGenericProductToLegacyShape(productResponse);
          if (normalizedProduct) {
            resolvedProductData = normalizedProduct;
          }
        } catch {
          resolvedProductData = localProductData;
        }
      }

      if (isMounted) {
        setProductData(resolvedProductData);
        setIsLoadingProduct(false);
      }
    };

    loadProductData();

    return () => {
      isMounted = false;
    };
  }, [productId, generatedFallbackProduct]);


  // NẠP DỮ LIỆU
  useEffect(() => {
    if (productData) {
      const safeStorages = Array.isArray(productData.storages) ? productData.storages : [];
      const safeColors = Array.isArray(productData.colors) ? productData.colors : [];
      const safeCarePlans = Array.isArray(productData.carePlans) ? productData.carePlans : [];
      const defaultCarePlanId =
        safeCarePlans.find((plan) => plan.isDefault)?.id ||
        safeCarePlans[0]?.id ||
        'none';

      setSelectedStorage(safeStorages[0] || null);
      setSelectedColor(safeColors[0] || null);
      setCurrentImageIdx(0);
      setSelectedCare(defaultCarePlanId);
      return;
    }

    setSelectedStorage(null);
    setSelectedColor(null);
  }, [productData]);

  // LOGIC CUỘN HEADER MẶT NẠ
  useEffect(() => {
    const handleScroll = () => setIsAtTop(window.scrollY <= 10);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (shouldRedirectToBrandDetail) {
    return <Navigate to={`/phones/${generatedBrandProduct.brand}/${generatedBrandProduct.id}`} replace />;
  }

  if (isLoadingProduct) return null;
  if (!productData) return <Navigate to="/" />;
  if (!selectedStorage || !selectedColor) return null;

  const selectedColorImages = Array.isArray(selectedColor.images) && selectedColor.images.length > 0
    ? selectedColor.images
    : ['https://placehold.co/720x720/f5f5f5/666?text=Phone'];

  const productSku = productData.sku || 'SM-F966BZKDXXV';
  const productDisclaimer = productData.disclaimer || `${productData.name} không bao gồm củ sạc.`;
  const productUnboxingItems = Array.isArray(productData.unboxingItems) && productData.unboxingItems.length > 0
    ? productData.unboxingItems
    : ['Điện thoại thông minh', 'Cáp truyền dữ liệu', 'Que lấy sim'];
  const productHeroImage = productData.media?.heroImage || unboxingBgImg;
  const productActualSizeImage = productData.media?.actualSizeImage || actualSizeImg;
  const productExpertAvatar = productData.media?.heroImage || expertAvatar;
  const rewardsText = productData.rewardRate
    ? `Tích lũy ${productData.rewardRate}`
    : 'Tích lũy ưu đãi thành viên';
  const deliveryNote = productData.purchaseOptions?.deliveryEstimate
    ? `${productData.purchaseOptions.deliveryEstimate}. Đến bước thanh toán để kiểm tra giá trị ưu đãi cuối cùng`
    : 'Giao hàng từ 26.07. Đến bước thanh toán để kiểm tra giá trị ưu đãi cuối cùng';

  const productCarePlans = Array.isArray(productData.carePlans) && productData.carePlans.length > 0
    ? productData.carePlans
    : [
        {
          id: 'premium',
          title: 'Gói Rơi vỡ vào nước',
          priceText: '379.000 ₫/tháng hoặc 9.290.000 ₫',
          benefits: [
            'Bảo vệ thiết bị với các rủi ro liên quan rơi vỡ và vào nước',
            'Thay mới thiết bị khi hư hại trên 85%',
            'Dịch vụ và linh kiện chính hãng',
          ],
        },
        {
          id: 'extended',
          title: 'Gói Gia hạn bảo hành',
          priceText: 'Chỉ từ 2.990.000 ₫',
          benefits: ['Gia hạn bảo hành chính hãng với các lỗi liên quan kỹ thuật'],
        },
        {
          id: 'none',
          title: 'Không, cảm ơn',
          priceText: '0 ₫',
          benefits: [],
        },
      ];

  const productOnlineBenefits = Array.isArray(productData.onlineBenefits) && productData.onlineBenefits.length > 0
    ? productData.onlineBenefits
    : [
        { id: 'trade-in', title: 'Thu cũ đổi mới tối ưu chi phí', description: 'Áp dụng đồng thời thu cũ đổi mới nhiều thiết bị từ thương hiệu khác nhau' },
        { id: 'care-plus', title: 'Samsung Care+', description: 'Samsung Care+ bảo vệ toàn diện' },
        { id: 'store-pickup', title: 'Mua Trực tuyến, Nhận tại cửa hàng', description: 'Nhận đơn hàng trực tuyến tại Cửa hàng trải nghiệm và Trung tâm bảo hành Samsung gần bạn.' },
        { id: 'exchange', title: 'Đổi hàng', description: 'Áp dụng đổi hàng trong 15 ngày nếu phát sinh lỗi được xác nhận từ nhà sản xuất' },
        { id: 'rewards', title: 'Samsung Rewards', description: 'Đăng nhập ngay để tích lũy Samsung Rewards' },
      ];

  const productOffers = Array.isArray(productData.offers) && productData.offers.length > 0
    ? productData.offers
    : [
        { id: 'rewards-double', tag: 'Samsung Rewards', title: 'Ưu đãi x2 giá trị đổi điểm tối đa 1 triệu', description: '' },
        { id: 'payment-discount', tag: 'Ưu đãi thanh toán', title: 'Thanh toán trước giảm đến 1 triệu', description: 'Áp dụng thanh toán qua thẻ quốc tế/ ATM/ mã QR/ Ví điện tử' },
      ];
  const currentProductStock = Number(productData.stock || 0);
  const isProductOutOfStock = currentProductStock <= 0;

  const nextImage = () => setCurrentImageIdx((prev) => (prev + 1) % selectedColorImages.length);
  const prevImage = () => setCurrentImageIdx((prev) => (prev === 0 ? selectedColorImages.length - 1 : prev - 1));
  const handleSelectColor = (color) => { setSelectedColor(color); setCurrentImageIdx(0); };

  const buildCheckoutItem = (qty = 1) => ({
    productId: productData.id,
    name: productData.name,
    brand: productData.brand || 'samsung',
    series: productData.series || '',
    category: productData.category || 'Điện thoại',
    imageUrl: selectedColorImages[0] || productHeroImage || '',
    detailPath: `/product/${productData.id}`,
    storageId: selectedStorage.id,
    storageLabel: selectedStorage.label,
    colorId: selectedColor.id,
    colorName: selectedColor.name,
    sku: productSku,
    price: Number(selectedStorage.price || productData.priceBase || 0),
    stock: currentProductStock,
    qty,
  });

  const handleAddToCart = () => {
    if (!isAuthenticated) {
      setShowLoginToast(true);
      return;
    }
    if (isProductOutOfStock) {
      setPurchaseMessage(`${productData.name} hiện đã hết hàng.`);
      return;
    }
    addToCart(buildCheckoutItem(1));
    setPurchaseMessage(`Đã thêm ${productData.name} vào giỏ hàng.`);
  };

  const handleBuyNow = () => {
    if (!isAuthenticated) {
      setShowLoginToast(true);
      return;
    }
    if (isProductOutOfStock) {
      setPurchaseMessage(`${productData.name} hiện đã hết hàng.`);
      return;
    }
    startCheckoutFromSingleItem(buildCheckoutItem(1));
    navigate('/checkout');
  };

  return (
    <div className="product-page-wrapper">
      <LoginToast
        visible={showLoginToast}
        message="Bạn phải đăng nhập mới thêm vào giỏ / mua hàng!"
        onClose={() => setShowLoginToast(false)}
      />

      {/* ========================================================
          📍 GIAO DIỆN 1: TRANG MUA HÀNG CHÍNH (HIỂN THỊ MẶC ĐỊNH)
      ======================================================== */}
      {activeView === 'buy' && (
        <>
          {/* 2. THANH SUB-HEADER CŨ CỦA BÁC */}
          <div className="product-sub-header">
            <div className="container sub-header-top">
              <div className="left-info">
                <span className="badge-new">Mới ra mắt</span>
                <h2>{productData.name}</h2>
              </div>
              <div className="right-info">
                <div className="price-info">
                  <span>Từ {selectedStorage.price.toLocaleString('vi-VN')} ₫ <small>khi thu cũ đổi mới</small></span>
                </div>
                <div className="delivery-info">
                  <span>🚚 Giao hàng miễn phí</span> <span className="separator">|</span> <span>🏪 Nhận tại cửa hàng</span>
                </div>
                <button type="button" className="btn-buy-now" onClick={handleBuyNow} disabled={isProductOutOfStock}>Mua ngay</button>
                <button type="button" className="btn-add-cart" onClick={handleAddToCart} disabled={isProductOutOfStock}>
                  {isProductOutOfStock ? 'Hết hàng' : 'Thêm vào giỏ'}
                </button>
              </div>
            </div>
            <div className="container sub-header-bottom">
              {/* 📍 Đã bỏ in đậm. Mặc định cả 2 chữ đều màu xám mờ. */}
              <nav className="product-tabs" style={{ display: 'flex', gap: '40px', alignItems: 'center' }}>
                <a 
                  style={{ cursor: 'pointer', color: '#555', fontWeight: '600', paddingBottom: '10px' }} 
                  onClick={() => setActiveView('tinh-nang')}
                >
                  Tính năng
                </a>
                <a 
                  style={{ cursor: 'pointer', color: '#555', fontWeight: '600', paddingBottom: '10px' }}
                >
                  So sánh
                </a>
              </nav>
            </div>
          </div>

          {purchaseMessage && (
            <div className="container">
              <div className="purchase-feedback" role="status" aria-live="polite">{purchaseMessage}</div>
            </div>
          )}

          {/* 3. KHUNG LAYOUT CHÍNH */}
          <div className="container product-main-layout">
            <div className="media-sticky-column">
              <div className="media-gallery">
                {selectedColorImages.length > 1 && <button className="nav-btn prev-btn" onClick={prevImage}>‹</button>}
                <div className="image-display"><img src={selectedColorImages[currentImageIdx]} alt={productData.name} /></div>
                {selectedColorImages.length > 1 && <button className="nav-btn next-btn" onClick={nextImage}>›</button>}
                <div className="gallery-dots">
                  {selectedColorImages.map((_, idx) => (<span key={idx} className={`dot ${idx === currentImageIdx ? 'active' : ''}`}></span>))}
                </div>
              </div>
            </div>

            <div className="info-scroll-column">
              <div className="feature-badges">
                {productData.features.map((feat, i) => (<div className="f-badge" key={i}><span className="icon">✨</span> {feat}</div>))}
              </div>
              <hr className="divider" />

              <div className="option-section">
                <h3>Thiết bị <small>Vui lòng chọn thiết bị</small></h3>
                <div className="option-box active">
                  <span className="opt-name">{productData.name}</span><span className="opt-price">{productData.priceBase.toLocaleString('vi-VN')} ₫</span>
                </div>
              </div>

              <div className="option-section">
                <h3>Bộ nhớ <small>Chọn dung lượng thiết bị</small></h3>
                <div className="storage-grid">
                  {productData.storages.map(storage => (
                    <div key={storage.id} className={`option-box ${selectedStorage.id === storage.id ? 'active' : ''}`} onClick={() => setSelectedStorage(storage)}>
                      <span className="opt-name">{storage.label}</span><span className="opt-price">{storage.price.toLocaleString('vi-VN')} ₫</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="option-section color-section">
                <h3>Màu sắc <small>Chọn màu yêu thích</small></h3>
                <p className="current-color-name">Màu: <b>{selectedColor.name}</b></p>
                <div className="color-circles">
                  {productData.colors.map(color => (
                    <div key={color.id} className={`color-swatch-wrap ${selectedColor.id === color.id ? 'active' : ''}`} onClick={() => handleSelectColor(color)}>
                      <span className="color-circle" style={{ backgroundColor: color.hex }} title={color.name}></span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 4. KHỐI SAMSUNG CARE+ */}
          <div className="container samsung-care-section">
            <div className="care-header">
              <div className="care-title-wrap">
                <h2>Samsung Care+</h2>
                <p className="care-subtitle">Bảo vệ toàn diện thiết bị của bạn khỏi sự cố bất ngờ với dịch vụ sửa chữa và linh kiện chính hãng</p>
              </div>
              <a href="#learn-more" className="care-learn-more">Learn more</a>
            </div>

            <div className="care-cards-wrapper">
              {productCarePlans.map((plan) => (
                <div
                  key={plan.id}
                  className={`care-card ${plan.id === 'none' ? 'none-card' : ''} ${selectedCare === plan.id ? 'active' : ''}`}
                  onClick={() => setSelectedCare(plan.id)}
                >
                  {plan.id === 'none' ? (
                    <h4>{plan.title}</h4>
                  ) : (
                    <>
                      <div className="care-card-header">
                        <h4>{plan.title}</h4>
                        <p className="price">{plan.priceText}</p>
                      </div>
                      {Array.isArray(plan.benefits) && plan.benefits.length > 0 && (
                        <ul className="care-features">
                          {plan.benefits.map((benefit, index) => (
                            <li key={`${plan.id}-${index}`}>{benefit}</li>
                          ))}
                        </ul>
                      )}
                    </>
                  )}
                </div>
              ))}
            </div>
            <p className="tax-note">Giá đã bao gồm thuế</p>
          </div>

          {/* 5. KHỐI ƯU ĐÃI TRỰC TUYẾN */}
          <div className="container online-benefits-section">
            <h2 className="section-title">Mua ngay tại Cửa hàng Trực tuyến Samsung. Nhận thêm nhiều ưu đãi</h2>

            <div className="benefits-carousel-wrapper">
              {canScrollLeft && (
                <button className="nav-arrow left-arrow" onClick={() => scrollBenefits('left')}>
                  <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
                </button>
              )}

              <div className="benefits-carousel" ref={benefitsRef} onScroll={handleBenefitsScroll}>
                {productOnlineBenefits.map((benefit) => (
                  <div className="benefit-card" key={benefit.id}>
                    <div className="icon-box">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <circle cx="12" cy="12" r="8"></circle>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h8"></path>
                      </svg>
                    </div>
                    <h4>{benefit.title}</h4>
                    <p>{benefit.description}</p>
                  </div>
                ))}
              </div>

              {canScrollRight && (
                <button className="nav-arrow right-arrow" onClick={() => scrollBenefits('right')}>
                  <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
                </button>
              )}
            </div>
            <div className="benefits-progress"><div className="progress-bar-fill"></div></div>
          </div>

          {/* 6. KHỐI MỞ HỘP SIÊU PHẨM */}
          <div className="container product-unboxing-section">
            <div className="unboxing-title-wrap">
              <h3>Mở hộp siêu phẩm</h3>
            </div>
            <div className="unboxing-main-grid">
              <div className="unboxing-items-column">
                <div className="single-image-wrap">
                  <img src={productHeroImage} alt={`Mở hộp ${productData.name}`} />
                </div>
              </div>
              <div className="purchase-summary-column">
                <div className="summary-info-box">
                  <div className="product-identity">
                    <h4>{productData.name}</h4>
                    <p className="product-sku">{productSku}</p>
                  </div>
                  <div className="specs-price-wrap">
                    <span className="current-specs">{selectedStorage.label} | {selectedColor.name}</span>
                    <span className="current-price">{selectedStorage.price.toLocaleString('vi-VN')} ₫</span>
                  </div>
                  <p className="rewards-text">{rewardsText}</p>
                </div>
                <div className="summary-actions-box">
                  <div className="summary-button-row">
                    <button type="button" className="btn-buy-now-blue" onClick={handleBuyNow} disabled={isProductOutOfStock}>Mua ngay</button>
                    <button type="button" className="btn-add-cart-blue" onClick={handleAddToCart} disabled={isProductOutOfStock}>
                      {isProductOutOfStock ? 'Hết hàng' : 'Thêm vào giỏ'}
                    </button>
                  </div>
                  <div className="post-actions-info">
                    <p className="delivery-note-blue">
                      {deliveryNote}
                    </p>
                    <Link to="/chat" className="btn-chat-link">
                      <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M12 2C6.477 2 2 6.477 2 12c0 1.821.484 3.53 1.331 5.003L2.051 21.6l4.733-1.28C8.214 21.366 10.04 22 12 22c5.523 0 10-4.477 10-10S17.523 2 12 2zm1 14.25h-2v-1.5h2v1.5zm1.75-6.75c-.322 2.373-1.75 3.123-1.75 3.123v.377h-2v-.75c0-1.103 1.25-1.921 1.75-2.625.32-.45.5-.823.5-1.125 0-.827-.673-1.5-1.5-1.5s-1.5.673-1.5 1.5H8.5c0-1.933 1.567-3.5 3.5-3.5s3.5 1.567 3.5 3.5c0 .647-.234 1.229-.625 1.625z" /></svg>
                      Trò chuyện với chuyên gia
                    </Link>
                  </div>
                </div>
              </div>
            </div>
            <div className="unboxing-footer-notes">
              <ol className="notes-list">
                {productUnboxingItems.map((item, index) => (
                  <li key={`box-item-${index}`}>{item}</li>
                ))}
              </ol>
              <p className="disclaimer-note">* {productDisclaimer}</p>
            </div>
          </div>

          {/* KHỐI QUÀ TẶNG VÀ ƯU ĐÃI */}
          <div className="container gifts-offers-section">
            <h2 className="section-title">Quà tặng và ưu đãi</h2>
            <div className="offers-grid">
              {productOffers.map((offer) => (
                <div className="offer-card" key={offer.id}>
                  <div className="offer-info">
                    <span className="offer-tag">{offer.tag}</span>
                    <h4 className="offer-title">{offer.title}</h4>
                    {offer.description && <p className="offer-desc">{offer.description}</p>}
                    {offer.linkText && <a href="#learn-more" className="offer-link">{offer.linkText}</a>}
                  </div>
                  <div className="offer-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 3l2.8 5.8 6.2.9-4.5 4.3 1.1 6.1L12 17.2 6.4 20.1l1.1-6.1L3 9.7l6.2-.9L12 3z"></path>
                    </svg>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 7. KHỐI XEM KÍCH THƯỚC THỰC TẾ */}
          <div className="container actual-size-section">
            <div className="accordion-header" onClick={() => setIsActualSizeOpen(!isActualSizeOpen)}>
              <h3>Xem kích thước thực tế</h3>
              <div className={`chevron-icon ${isActualSizeOpen ? 'open' : ''}`}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="6 9 12 15 18 9"></polyline>
                </svg>
              </div>
            </div>
            <div className={`accordion-content ${isActualSizeOpen ? 'show' : 'hide'}`}>
              <div className="image-wrapper">
                <img src={productActualSizeImage} alt={`Kích thước thực tế ${productData.name}`} />
              </div>
            </div>
          </div>

          {/* 8. KHỐI CÁC TÍNH NĂNG NỔI BẬT */}
          <div className="container highlight-features-section">
            <div className="accordion-header" onClick={() => setIsFeaturesOpen(!isFeaturesOpen)}>
              <h3>Các tính năng nổi bật</h3>
              <div className={`chevron-icon ${isFeaturesOpen ? 'open' : ''}`}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="6 9 12 15 18 9"></polyline>
                </svg>
              </div>
            </div>
            <div className={`accordion-content ${isFeaturesOpen ? 'show' : 'hide'}`}>
              <div className="features-grid">
                <div className="feature-item">
                  <div className="feat-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="12" y1="3" x2="12" y2="21"></line>
                      <path d="M4 12h5m0 0l-2-2m2 2l-2 2"></path>
                      <path d="M20 12h-5m0 0l2-2m-2 2l2 2"></path>
                    </svg>
                  </div>
                  <div className="feat-text">
                    <h4>Siêu mỏng. Siêu nhẹ</h4>
                    <p>Thế hệ Galaxy Z Fold với thiết kế đột phá - mỏng, nhẹ nhất từ trước đến nay. Màn hình được mở rộng cả trong lẫn ngoài, mang đến một thế giới tinh xảo không giới hạn. Trải nghiệm Ultra. Gập Mở.<sup>1</sup></p>
                  </div>
                </div>
                <div className="feature-item">
                  <div className="feat-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 4h10a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"></path>
                      <path d="M17 6h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-2"></path>
                      <line x1="9" y1="4" x2="9" y2="20"></line>
                    </svg>
                  </div>
                  <div className="feat-text">
                    <h4>Mỏng. Mạnh</h4>
                    <p>{productData.name} được tái thiết kế để có độ bền vượt trội. Thiết bị sở hữu khung máy cao cấp cùng bản lề cải tiến, mỏng hơn nhưng vẫn đảm bảo độ bền trong quá trình sử dụng hằng ngày.<sup>1,2,3,4</sup></p>
                  </div>
                </div>
                <div className="feature-item">
                  <div className="feat-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="7" y="3" width="10" height="18" rx="2" ry="2"></rect>
                      <circle cx="12" cy="7" r="1.5" fill="#000"></circle>
                      <circle cx="12" cy="12" r="1.5" fill="#000"></circle>
                      <circle cx="12" cy="17" r="1.5" fill="#000"></circle>
                      <circle cx="18" cy="12" r="0.5" fill="#000"></circle>
                    </svg>
                  </div>
                  <div className="feat-text">
                    <h4>Camera 200 MP chuẩn Ultra nay đã có mặt trên Galaxy Z Fold</h4>
                    <p>Ghi lại những khoảnh khắc tuyệt đẹp với độ phân giải siêu cao nhờ camera 200 MP sắc nét, giúp tái hiện mọi chi tiết nhỏ nhất trong từng khung hình. Camera được kết hợp hoàn hảo với công nghệ ProVisual Engine thế hệ mới.<sup>1,5</sup></p>
                  </div>
                </div>
                <div className="feature-item">
                  <div className="feat-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="6" y="6" width="12" height="12" rx="2" ry="2"></rect>
                      <path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3"></path>
                      <path d="M9 10a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2v-4z"></path>
                    </svg>
                  </div>
                  <div className="feat-text">
                    <h4>Siêu mỏng. Hiệu năng chuẩn Ultra</h4>
                    <p>Nâng tầm trải nghiệm chiến game của bạn với vi xử lý di động tiên tiến nhất từ trước đến nay. Bộ vi xử lý thế hệ mới này được cải tiến toàn diện về CPU, GPU và NPU.<sup>1,6</sup></p>
                  </div>
                </div>
                <div className="feature-item">
                  <div className="feat-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="5" y="4" width="10" height="16" rx="2" ry="2"></rect>
                      <path d="M8 2h4"></path>
                      <circle cx="17" cy="17" r="5" fill="#fff"></circle>
                      <path d="M17 14v3l2 2"></path>
                    </svg>
                  </div>
                  <div className="feat-text">
                    <h4>Pin bền bỉ cho cả ngày dài</h4>
                    <p>Với dung lượng pin 4400 mAh cùng công nghệ mDNIe tối ưu hiệu suất điện năng mà không hao tốn pin, bạn hoàn toàn có thể yên tâm trải nghiệm.<sup>7,8,9</sup></p>
                  </div>
                </div>
                <div className="feature-item">
                  <div className="feat-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="#2189ff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 2l2.4 6.6H21l-5.3 4.2 2 6.6-5.7-4.4-5.7 4.4 2-6.6-5.3-4.2h6.6L12 2z" fill="#2189ff"></path>
                      <path d="M4 4l1 3h3l-2.4 1.8 1 3-2.6-2-2.6 2 1-3L0 7h3l1-3z" fill="#2189ff"></path>
                    </svg>
                  </div>
                  <div className="feat-text">
                    <h4>Khi Galaxy AI được tối ưu trên màn hình lớn</h4>
                    <p>Mở rộng thế giới của bạn theo cách chưa từng có với Galaxy AI. Cứ đặt câu hỏi và bạn sẽ nhận được câu trả lời ngay lập tức, dễ dàng chỉnh sửa và nâng cấp chất lượng ảnh theo ý muốn.<sup>10,11,12,13,14</sup></p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 9. KHỐI MÔ HÌNH 360 ĐỘ TƯƠNG TÁC */}
          <section className="product-3d-view-section">
            <div className="three-d-canvas-wrapper">
              <Canvas camera={{ position: [0, 1.5, 4], fov: 50 }} dpr={[1, 2]}>
                <ambientLight intensity={0.6} />
                <directionalLight position={[5, 10, 5]} intensity={1.5} castShadow />
                <Environment preset="city" />
                <Model url="/models/samsung_galaxy_s23_ultra.glb" scale={1} position={[0, -0.5, 0]} />
                <OrbitControls enableZoom={false} enablePan={false} autoRotate={true} autoRotateSpeed={0.5} minPolarAngle={Math.PI / 2.2} maxPolarAngle={Math.PI / 1.8} />
              </Canvas>
            </div>
            <div className="container ui-overlay-content">
              <div className="top-content-wrap">
                <h2 className="main-3d-title">Thiết kế tinh gọn trong sắc màu tinh tế</h2>
              </div>
              <div className="three-sixty-icon-box">
                <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
                  <path d="M100 60c0 22.1-17.9 40-40 40S20 82.1 20 60" fill="none" stroke="#000" strokeWidth="2" strokeDasharray="4 4" />
                  <path d="M100 60c0 2.2 0 4.3-.4 6.4L110 60l-10-6.4 0 6.4z" fill="#000" />
                  <text x="60" y="65" textAnchor="middle" fontSize="18" fontWeight="bold">360°</text>
                </svg>
              </div>
              <div className="expert-chat-ui-wrap">
                <div className={`expert-message-popup ${isChatOpen ? 'show' : 'hide'}`}>
                  <button className="btn-close-popup" onClick={() => setIsChatOpen(false)}>✕</button>
                  <p className="popup-text">Bạn chưa sẵn sàng để thanh toán? Hỏi các chuyên gia về sản phẩm của chúng tôi để biết thêm chi tiết sản phẩm</p>
                </div>
                <div className="expert-avatar-n-dot" onClick={() => setIsChatOpen(!isChatOpen)}>
                  <img src={productExpertAvatar} alt={`Tư vấn ${productData.name}`} className="avatar-img" />
                  <div className="active-dot"></div>
                </div>
              </div>
            </div>
          </section>
        </>
      )}

      {/* ========================================================
          📍 GIAO DIỆN 2: TRANG TÍNH NĂNG CHUYÊN SÂU 
          (Gọi file con FeatureTab.jsx vào đây)
      ======================================================== */}
      {activeView === 'tinh-nang' && (
         <FeatureTab productData={productData} 
         setActiveView={setActiveView}
         isAtTop={isAtTop} />
      )}

    </div>
  );
}
