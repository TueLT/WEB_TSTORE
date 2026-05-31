import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAiRecommendations, getProducts } from '../services/api';
import { GENERATED_BRAND_PHONES, GENERATED_BRAND_PHONES_MAP } from '../data/PhoneBrandCatalog';
import useAuthStore from '../store/useAuthStore';
import { buildRecommendationBehaviorContext } from '../utils/recommendationBehavior';
import {
  isPhoneCategory,
  mergeProductsById,
  normalizeRemotePhoneProduct,
} from '../utils/catalogProductHelpers';

// Import ảnh nền nội bộ của bác
import heroBg1 from '../image/HOME_Hero-KV_Galaxy-S26-Ultra_PC_1920x1080_LTR_countdown.webp';
import heroBg2 from '../image/s26-plus.avif';

// Cứ ví dụ thư mục của bác tên là "video" nằm ngang hàng với "image"
import aiTvVideo from '../video/vid1.webm'; // <-- Bác nhớ sửa đúng tên file của bác nhé

const staticHomePhones = GENERATED_BRAND_PHONES;

const formatVnd = (value = 0) => `${Number(value || 0).toLocaleString('vi-VN')} ₫`;
const getPhonePath = (phone = {}) =>
  GENERATED_BRAND_PHONES_MAP[phone.id] ? `/phones/${phone.brand}/${phone.id}` : `/product/${phone.id}`;

export default function HomePage() {
  const hero1Ref = useRef(null);
  const [scale, setScale] = useState(1);
  const authUser = useAuthStore((state) => state.user);
  const [remoteHomePhones, setRemoteHomePhones] = useState([]);

  const [recommendedProducts, setRecommendedProducts] = useState([]);
  const [loadingRecommendations, setLoadingRecommendations] = useState(true);
  const [recommendationError, setRecommendationError] = useState(null);
  const [recommendationSource, setRecommendationSource] = useState('fallback');
  const [recommendationPersonalized, setRecommendationPersonalized] = useState(false);

  const homePhones = useMemo(
    () => mergeProductsById(remoteHomePhones, staticHomePhones),
    [remoteHomePhones]
  );
  const phoneHeroPick = useMemo(
    () => homePhones.find((phone) => phone.id === 'samsung-galaxy-s25-ultra') || homePhones[0],
    [homePhones]
  );
  const phoneSections = useMemo(() => [
    homePhones.slice(0, 4),
    homePhones.slice(4, 8),
    homePhones.slice(8, 12),
  ], [homePhones]);
  const recommendationBehavior = useMemo(
    () => buildRecommendationBehaviorContext({ user: authUser }),
    [authUser?.id]
  );
  const recommendationBadgeLabel = recommendationPersonalized
    ? recommendationSource === 'ai'
      ? 'AI cá nhân hóa'
      : 'Gợi ý cá nhân hóa'
    : recommendationSource === 'ai'
      ? 'AI recommendation'
      : 'Fallback recommendation';

  // Vẫn giữ 2 cái mỏ neo để chỉ định chính xác khối nào là khối nào
  const recommendRef = React.useRef(null);

  // 📍 HÀM CUỘN VẠN NĂNG (Dùng cho mọi khối) 📍
  // Bác truyền vào 3 thứ: (1) Mỏ neo của khối cần cuộn, (2) Hướng cuộn, (3) Khoảng cách cuộn
  const scrollCarousel = (carouselRef, direction, scrollAmount) => {
    if (carouselRef.current) {
      carouselRef.current.scrollBy({ 
        left: direction === 'left' ? -scrollAmount : scrollAmount, 
        behavior: 'smooth' 
      });
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      if (hero1Ref.current) {
        const rect = hero1Ref.current.getBoundingClientRect();
        const windowHeight = window.innerHeight;

        if (rect.top < 0) {
          const newScale = Math.max(0.9, 1 + (rect.top / windowHeight) * 0.1);
          setScale(newScale);
        } else {
          setScale(1);
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    let isMounted = true;

    getProducts()
      .then((response) => {
        if (!isMounted) return;

        const source = Array.isArray(response) ? response : [];
        setRemoteHomePhones(
          source
            .filter((item) => isPhoneCategory(item?.category))
            .map((item) => normalizeRemotePhoneProduct(item))
        );
      })
      .catch((error) => {
        console.warn('Khong the dong bo san pham trang chu:', error);
        if (isMounted) setRemoteHomePhones([]);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;
    const fallbackProducts = homePhones.slice(0, 8).map((phone) => ({
      ...phone,
      reason: 'Điện thoại nổi bật, phù hợp để khám phá nhanh trên trang chủ.',
    }));

    setLoadingRecommendations(true);
    setRecommendationError(null);

    const recommendationPayload = {
      limit: 8,
      context: {
        page: 'home',
        intent: 'Gợi ý điện thoại nổi bật, đa thương hiệu, dễ mua trong trang chủ.',
        behavior: recommendationBehavior,
      },
      candidates: homePhones.map((phone) => ({
        id: phone.id,
        name: phone.name,
        brand: phone.brand,
        series: phone.series,
        category: phone.category,
        priceBase: phone.priceBase,
        features: phone.features,
        status: phone.status,
        stock: phone.stock,
      })),
    };

    getAiRecommendations(recommendationPayload)
      .then((response) => {
        if (!isMounted) return;

        const reasonById = new Map(
          (response?.recommendations || []).map((item) => [item.id, item.reason])
        );
        const productsFromAi = (response?.recommendations || [])
          .map((item) => homePhones.find((phone) => phone.id === item.id))
          .filter(Boolean)
          .map((phone) => ({
            ...phone,
            reason: reasonById.get(phone.id) || 'Phù hợp với nhu cầu mua điện thoại phổ biến.',
          }));

        setRecommendedProducts(productsFromAi.length > 0 ? productsFromAi : fallbackProducts);
        setRecommendationSource(response?.source || 'fallback');
        setRecommendationPersonalized(Boolean(response?.personalized || recommendationBehavior.hasSignals));
        setRecommendationError(response?.message || null);
      })
      .catch((error) => {
        if (!isMounted) return;
        console.error('Lỗi tải gợi ý AI:', error);
        setRecommendedProducts(fallbackProducts);
        setRecommendationSource('fallback');
        setRecommendationPersonalized(Boolean(recommendationBehavior.hasSignals));
        setRecommendationError('Không thể gọi AI recommendation, đang dùng danh sách điện thoại nổi bật.');
      })
      .finally(() => {
        if (isMounted) setLoadingRecommendations(false);
      });

    return () => {
      isMounted = false;
    };
  }, [homePhones, recommendationBehavior.signature]);

  // 1. TẠO REF VÀ STATE CHO VIDEO Ở ĐÂY
  const tvVideoRef = useRef(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState(true);

  // 2. HÀM XỬ LÝ KHI BẤM NÚT
  const togglePlay = () => {
    if (isVideoPlaying) {
      tvVideoRef.current.pause(); // Lệnh dừng video
    } else {
      tvVideoRef.current.play();  // Lệnh chạy video
    }
    setIsVideoPlaying(!isVideoPlaying); // Đảo ngược trạng thái
  };

  return (
    <div className="samsung-homepage-transparent">

      {/* KHU VỰC 1 */}
      <section className="hero-fullscreen hero-1" ref={hero1Ref} style={{ backgroundImage: `url(${heroBg1})`, transform: `scale(${scale})` }}>
        <div className="container hero-content-box left-align">
          <div className="hero-actions-small">
            <Link to="/phones/samsung" className="btn-learn-more-underline">Tìm hiểu thêm</Link>
            <Link to={getPhonePath(phoneHeroPick)} className="btn-buy-round-small">Mua</Link>
          </div>
        </div>
      </section>

      {/* KHOẢNG TRẮNG CỐ ĐỊNH GIỮA KHỐI 1 VÀ 2 */}
      <div className="spacer-white"></div>

      {/* KHU VỰC 2 */}
      <section className="hero-fullscreen hero-2" style={{ backgroundImage: `url(${heroBg2})` }}>
        <div className="container hero-content-box right-align">
          <div className="hero-actions-small">
            <Link to="/phones/samsung" className="btn-learn-more-underline">Tìm hiểu thêm</Link>
            <Link to={getPhonePath(phoneSections[0][1] || phoneHeroPick)} className="btn-buy-round-small">Mua</Link>
          </div>
        </div>
      </section>

      {/* KHOẢNG TRẮNG CỐ ĐỊNH GIỮA KHỐI 2 VÀ 3 */}
      <div className="spacer-white"></div>

      {/* KHU VỰC 3: LƯỚI 4 SẢN PHẨM NỀN XÁM NHẠT */}
      <section className="samsung-grid-section">
        {/* Để khối này hẹp lại bằng với khối 2, tôi dùng chung cấu trúc max-width */}
        <div className="container-narrow">
          <div className="grid-row">
            {phoneSections[0].map(item => (
              <Link to={getPhonePath(item)} className="grid-card" key={item.id}>
                <h3 className="product-title">{item.name}</h3>
                <div className="image-wrap">
                  <img src={item.imageUrl} alt={item.name} />
                </div>

                {/* 1. THÊM NÚT MUA ẨN Ở ĐÂY BÁC NHÉ */}
                <span className="btn-buy-hover">Mua</span>
              </Link>
            ))}
          </div>
        </div>
      </section>


      {/* KHU VỰC 4: VIDEO LÀM NỀN, CHỮ VÀ NÚT NẰM ĐÈ LÊN TRÊN */}
      <section className="ss-tv-section">
        <div className="ss-tv-wrapper">

          {/* HỘP CHỨA TOÀN BỘ (Dùng làm mỏ neo) */}
          <div className="video-as-bg-container">

            {/* 1. VIDEO CHẠY LÀM NỀN BÊN DƯỚI CÙNG */}
            <video ref={tvVideoRef} autoPlay loop muted playsInline className="bg-video-full">
              <source src={aiTvVideo} type="video/mp4" />
            </video>

            {/* 2. CHỮ NẰM ĐÈ LÊN TRÊN (CĂN GÓC TRÁI) */}
            <div className="text-overlay">
              <h2 className="tv-title">Galaxy AI Phones</h2>
              <p className="tv-subtitle">Khám phá điện thoại AI mới, camera mạnh và hiệu năng flagship</p>
              <div className="tv-actions">
                <Link to="/phones/samsung" className="btn-link">Tìm hiểu thêm</Link>
                <Link to="/phones" className="btn-outline">Xem tất cả điện thoại</Link>
              </div>
            </div>

            {/* 3. NÚT PAUSE NẰM ĐÈ LÊN TRÊN (GÓC DƯỚI TRÁI) */}
            <button className="btn-video-control" onClick={togglePlay}>
              {isVideoPlaying ? (
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M6 5h4v14H6V5zm8 0h4v14h-4V5z" />
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M8 5v14l11-7z" />
                </svg>
              )}
            </button>

          </div>

        </div>
      </section>

      {/* KHOẢNG TRẮNG CỐ ĐỊNH GIỮA KHỐI 4 VÀ 5 */}
      <div className="spacer-white"></div>

      {/* KHỐI 5: LƯỚI 4 SẢN PHẨM */}
      <section className="samsung-grid-section">
        <div className="container-narrow">
          <div className="grid-row">
            {phoneSections[1].map(item => (
              <Link to={getPhonePath(item)} className="grid-card" key={item.id}>
                <h3 className="product-title">{item.name}</h3>
                <div className="image-wrap">
                  <img src={item.imageUrl} alt={item.name} />
                </div>
                <span className="btn-buy-hover">Mua</span>
              </Link>
            ))}

          </div>
        </div>
      </section>
      
      {/* KHOẢNG TRẮNG GIỮA KHỐI 5 VÀ 6 */}
      <div className="spacer-white"></div>

      {/* KHU VỰC 6: ĐƯỢC YÊU THÍCH NHẤT (BẢN AN TOÀN CHỐNG SẬP) */}
      <section className="ss-favorite-section">
        <div className="favorite-wrapper">
          
          {/* Nền ảnh web Samsung */}
          <img src="/images/catalog/nen 1.png" alt={phoneHeroPick.name} className="bg-favorite-img" />

          {/* Nội dung đè lên trên */}
          <div className="favorite-content">
            <h2 className="fav-title">
              Điện thoại được <span>yêu thích nhất</span>
            </h2>
            <p className="fav-subtitle">
              Những mẫu smartphone nổi bật với AI, camera đẹp và hiệu năng mạnh được chọn nhiều trên TSTORE
            </p>
            {/* Nếu import { Link } ở trên rồi thì cái này sẽ chạy ngon lành */}
            <Link to="/phones" className="btn-outline-white">Xem thêm</Link>
          </div>

        </div>
      </section>
      
      {/* KHOẢNG TRẮNG CỐ ĐỊNH GIỮA KHỐI 6 VÀ 7 */}
      <div className="spacer-white"></div>

      {/* KHỐI 7: LƯỚI 4 SẢN PHẨM GIA DỤNG (Dùng lại class samsung-grid-section) */}
      <section className="samsung-grid-section">
        <div className="container-narrow">
          <div className="grid-row">
            {phoneSections[2].map(item => (
              <Link to={getPhonePath(item)} className="grid-card" key={item.id}>
                <h3 className="product-title">{item.name}</h3>
                <div className="image-wrap">
                  <img src={item.imageUrl} alt={item.name} />
                </div>
                <span className="btn-buy-hover">Mua</span>
              </Link>
            ))}

          </div>
        </div>
      </section>
      
      {/* KHOẢNG TRẮNG CỐ ĐỊNH GIỮA KHỐI 7 VÀ 8 */}
      <div className="spacer-white"></div>

      {/* KHỐI 8: ĐƯỢC ĐỀ XUẤT CHO BẠN (CUỘN NGANG) */}
      <section className="ss-recommend-section">
        <div className="container-narrow">
          
          <div className="recommend-heading">
            <h2 className="section-title">Được đề xuất cho bạn</h2>
            <span className={`ai-recommend-badge ${recommendationSource === 'ai' || recommendationPersonalized ? 'active' : ''}`}>
              {recommendationBadgeLabel}
            </span>
          </div>

          {/* KHUNG CUỘN NGANG SẢN PHẨM */}
          <div className="recommend-carousel" ref={recommendRef}>

            {/* ✅ TRẠNG THÁI: Đang tải */}
            {loadingRecommendations && (
              <div style={{ padding: '40px 20px', color: '#888', fontSize: '14px', whiteSpace: 'nowrap' }}>
                ⏳ AI đang chọn điện thoại phù hợp cho bạn...
              </div>
            )}

            {/* ✅ TRẠNG THÁI: Lỗi kết nối */}
            {recommendationError && (
              <div style={{ padding: '40px 20px', color: '#1259c3', fontSize: '14px', maxWidth: '460px', lineHeight: '1.6' }}>
                {recommendationError}
              </div>
            )}

            {/* ✅ TRẠNG THÁI: Hiển thị sản phẩm từ API */}
            {!loadingRecommendations && recommendedProducts.map(product => (
              <Link to={getPhonePath(product)} className="rec-card" key={product.id} style={{ textDecoration: 'none', color: 'inherit' }}>
                <div className="rec-image">
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = `https://placehold.co/300x300/f4f4f4/999?text=${encodeURIComponent(product.name)}`;
                    }}
                  />
                </div>
                <div className="rec-info">
                  <h4 className="rec-name">{product.name}</h4>
                  <div className="rec-price-box">
                    <span className="rec-price">
                      {formatVnd(product.priceBase)}
                    </span>
                    <span className="rec-discount" style={{
                      color: product.status === 'Sắp hết' ? '#e53935' : product.status === 'Hết hàng' ? '#999' : '#1259c3',
                      fontSize: '13px', fontWeight: 600
                    }}>
                      {product.reason || product.status}
                    </span>
                  </div>
                </div>
              </Link>
            ))}

          </div>

          {/* THANH ĐIỀU HƯỚNG BÊN DƯỚI (Thanh gạch ngang + 2 mũi tên) */}
          <div className="recommend-controls">
            <div className="rec-progress">
              <div className="rec-progress-bar"></div>
            </div>
            <div className="rec-arrows">
              <button onClick={() => scrollCarousel(recommendRef, 'left', 350)}>
                <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="1.5" fill="none"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" /></svg>
              </button>
              <button onClick={() => scrollCarousel(recommendRef, 'right', 350)}>
                <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="1.5" fill="none"><path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" /></svg>
              </button>
            </div>
          </div>

        </div>
      </section>

    </div>
  );
}
