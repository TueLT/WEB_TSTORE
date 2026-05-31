import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link, useSearchParams, useNavigate } from 'react-router-dom';
import { getProducts } from '../services/api';
import useAuthStore from '../store/useAuthStore';
import LoginToast from '../components/LoginToast';

// ─── CẤU HÌNH TỪNG TRANG DANH MỤC ──────────────────────────────────────────
const CATEGORY_CONFIG = {
  'dien-thoai': {
    title: 'Khám phá Điện thoại Galaxy',
    subCategories: [
      { id: 'all',   label: 'Điện thoại Galaxy', badge: true,  img: 'https://images.samsung.com/is/image/samsung/p6pim/vn/sm-s928bzkqxxv/gallery/vn-galaxy-s24-s928-sm-s928bzkqxxv-thumb-539462529?$252_252_PNG$', desc: 'Cánh tay đắc lực AI Galaxy AI' },
      { id: 'tab',   label: 'Galaxy Tab',         badge: false, img: 'https://images.samsung.com/is/image/samsung/p6pim/vn/sm-x910nzaaxxv/gallery/vn-galaxy-tab-s9-ultra-wifi-x910-sm-x910nzaaxxv-thumb-537402095?$252_252_PNG$' },
      { id: 'watch', label: 'Galaxy Watch',       badge: false, img: 'https://images.samsung.com/is/image/samsung/p6pim/vn/sm-r960nzkaxxv/gallery/vn-galaxy-watch6-classic-sm-r960-sm-r960nzkaxxv-thumb-537406987?$252_252_PNG$' },
      { id: 'buds',  label: 'Galaxy Buds',        badge: false, img: 'https://images.samsung.com/is/image/samsung/p6pim/vn/sm-r510nzaaxxv/gallery/vn-galaxy-buds2-pro-r510-sm-r510nzaaxxv-thumb-533190886?$252_252_PNG$' },
      { id: 'ring',  label: 'Galaxy Ring',        badge: false, img: 'https://images.samsung.com/is/image/samsung/p6pim/vn/sm-r940nzsaxxv/gallery/vn-galaxy-watch6-sm-r940-sm-r940nzsaxxv-thumb-537407000?$252_252_PNG$' },
      { id: 'acc',   label: 'Phụ kiện Galaxy',    badge: false, img: 'https://images.samsung.com/is/image/samsung/p6pim/vn/ef-ms928cwegvn/gallery/vn-galaxy-s24-ultra-standing-grip-case-ef-ms928-ef-ms928cwegvn-thumb-539304323?$252_252_PNG$' },
    ],
    filterTabs: ['Tất cả', 'Galaxy S', 'Galaxy Z', 'Galaxy A', 'So sánh', 'Phụ kiện Điện thoại Galaxy'],
    apiCategory: 'Điện thoại',
    // Thứ tự hiển thị các dòng
    seriesOrder: ['Galaxy S', 'Galaxy Z', 'Galaxy A'],
  },
  'tv': {
    title: 'Khám phá TV & AV',
    subCategories: [],
    filterTabs: ['Tất cả', 'Neo QLED', 'OLED', 'QLED', 'Crystal UHD', 'The Frame'],
    apiCategory: 'TV',
    seriesOrder: [],
  },
  'mobile': {
    title: 'Khám phá Di động',
    subCategories: [],
    filterTabs: ['Tất cả', 'Galaxy S', 'Galaxy Z', 'Galaxy A'],
    apiCategory: 'Điện thoại',
    seriesOrder: ['Galaxy S', 'Galaxy Z', 'Galaxy A'],
  },
  'accessory': {
    title: 'Khám phá Phụ kiện Galaxy',
    subCategories: [
      { id: 'all',      label: 'Phụ kiện nổi bật', badge: true,  img: 'https://images.samsung.com/is/image/samsung/p6pim/vn/ef-ms928cwegvn/gallery/vn-galaxy-s24-ultra-standing-grip-case-ef-ms928-ef-ms928cwegvn-thumb-539304323?$252_252_PNG$' },
      { id: 'sac',      label: 'Sạc',            badge: false, img: 'https://images.samsung.com/is/image/samsung/p6pim/vn/ep-t2510nbegww/gallery/vn-25w-power-adapter-black-ep-t2510nbegww-thumb-541214323?$252_252_PNG$' },
      { id: 'tai-nghe', label: 'Tai nghe',        badge: false, img: 'https://images.samsung.com/is/image/samsung/p6pim/vn/sm-r510nzaaxxv/gallery/vn-galaxy-buds2-pro-r510-sm-r510nzaaxxv-thumb-533190886?$252_252_PNG$' },
      { id: 'day-sac',  label: 'Dây sạc',        badge: false, img: 'https://images.samsung.com/is/image/samsung/p6pim/vn/ep-dx510jbegww/gallery/vn-usb-c-to-usb-c-cable-5a-ep-dx510-ep-dx510jbegww-thumb-543014777?$252_252_PNG$' },
      { id: 'pin',      label: 'Pin dự phòng',   badge: false, img: 'https://images.samsung.com/is/image/samsung/p6pim/vn/eb-p5300xjegww/gallery/vn-25w-portable-battery-eb-p5300-eb-p5300xjegww-thumb-542847547?$252_252_PNG$' },
    ],
    filterTabs: ['Tất cả', 'Sạc', 'Tai nghe', 'Dây sạc', 'Pin dự phòng'],
    apiCategory: null,
    seriesOrder: ['Sạc', 'Tai nghe', 'Dây sạc', 'Pin dự phòng'],
  },
  'search': {
    title: 'Kết quả tìm kiếm',
    subCategories: [],
    filterTabs: ['Tất cả kết quả'],
    apiCategory: null,
    seriesOrder: [],
  },
};

const FILTER_CHIPS = [
  'Phạm vi sản phẩm', 'Bộ nhớ', 'Khoảng Giá',
  'Kích Thước Màn Hình', 'Tính Năng', 'Mua Hàng Trực Tuyến', 'Độ phân giải Camera'
];

const SORT_OPTIONS = ['Bán chạy nhất', 'Mới nhất', 'Giá thấp đến cao', 'Giá cao đến thấp'];

const normalizeSearchText = (value = '') =>
  String(value)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .trim();

const doesProductMatchKeyword = (product, normalizedKeyword) => {
  const searchableText = normalizeSearchText(
    `${product?.name || ''} ${product?.series || ''} ${product?.category || ''}`
  );
  return searchableText.includes(normalizedKeyword);
};

export default function CategoryPage() {
  const { brand } = useParams();
  const [searchParams] = useSearchParams();
  const searchKeyword = (searchParams.get('q') || '').trim();
  const normalizedSearchKeyword = normalizeSearchText(searchKeyword);
  const isSearchMode = brand === 'search';
  const isAccessoryMode = brand === 'accessory';
  const config = CATEGORY_CONFIG[brand] || CATEGORY_CONFIG['dien-thoai'];
  const pageTitle = isSearchMode
    ? (searchKeyword ? `Kết quả tìm kiếm cho "${searchKeyword}"` : 'Tìm kiếm sản phẩm Samsung')
    : config.title;

  const [activeSubCat, setActiveSubCat]       = useState(config.subCategories[0]?.id || 'all');
  const [activeFilterTab, setActiveFilterTab] = useState(config.filterTabs[0]);
  const [activeSort, setActiveSort]           = useState(SORT_OPTIONS[0]);
  const [products, setProducts]               = useState([]);
  const [loading, setLoading]                 = useState(true);
  const [error, setError]                     = useState(null);
  const filterTabsBarRef = useRef(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setLoading(true);
    setError(null);
    setActiveSubCat(config.subCategories[0]?.id || 'all');
    setActiveFilterTab(config.filterTabs[0]);
    getProducts()
      .then(data => {
        let filtered = data;

        if (!isSearchMode && config.apiCategory) {
          const normalizedApiCategory = normalizeSearchText(config.apiCategory);
          filtered = data.filter((p) => normalizeSearchText(p.category) === normalizedApiCategory);
        }

        if (!isSearchMode && isAccessoryMode) {
          filtered = data.filter((p) => normalizeSearchText(p.category) !== 'dien thoai');
        }

        setProducts(filtered);
        setLoading(false);
      })
      .catch(() => {
        setError('Không thể tải sản phẩm. Hãy chắc chắn Backend đang chạy tại localhost:5000!');
        setLoading(false);
      });
  }, [brand, config.apiCategory, config.filterTabs, config.subCategories, isAccessoryMode, isSearchMode]);

  const searchProducts = React.useMemo(() => {
    if (!isSearchMode) return products;
    if (!normalizedSearchKeyword) return [];
    return products.filter(product => doesProductMatchKeyword(product, normalizedSearchKeyword));
  }, [isSearchMode, normalizedSearchKeyword, products]);

  const sourceProducts = isSearchMode ? searchProducts : products;

  // Lọc sản phẩm theo tab đang chọn
  const filteredProducts = (
    isSearchMode ||
    activeFilterTab === 'Tất cả' ||
    activeFilterTab === 'Tất cả kết quả'
  )
    ? sourceProducts
    : sourceProducts.filter(p => p.series === activeFilterTab);

  // Nhóm theo series (nếu đang xem "Tất cả")
  const groupedBySeries = React.useMemo(() => {
    if (isSearchMode || activeFilterTab !== 'Tất cả') return null;

    const order = config.seriesOrder.length > 0 ? config.seriesOrder : [...new Set(products.map(p => p.series).filter(Boolean))];
    return order
      .map(seriesName => ({
        name: seriesName,
        items: products.filter(p => p.series === seriesName),
      }))
      .filter(group => group.items.length > 0);
  }, [products, activeFilterTab, config.seriesOrder, isSearchMode]);

  // Sắp xếp sản phẩm
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (activeSort === 'Giá thấp đến cao') return a.priceBase - b.priceBase;
    if (activeSort === 'Giá cao đến thấp') return b.priceBase - a.priceBase;
    return 0;
  });

  const pinFilterTabsToTop = () => {
    if (!filterTabsBarRef.current) return;

    const stickyTop = Math.ceil(filterTabsBarRef.current.getBoundingClientRect().top + window.scrollY + 2);
    window.scrollTo({ top: stickyTop, behavior: 'auto' });

    // Chạy thêm 1 nhịp sau render để loại bỏ tình trạng chỉ "kịch" sau khi hover.
    requestAnimationFrame(() => {
      if (!filterTabsBarRef.current) return;
      const correctedTop = Math.ceil(filterTabsBarRef.current.getBoundingClientRect().top + window.scrollY + 2);
      if (Math.abs(window.scrollY - correctedTop) > 1) {
        window.scrollTo({ top: correctedTop, behavior: 'auto' });
      }
    });
  };

  const handleFilterTabClick = (tab) => {
    setActiveFilterTab(tab);
    pinFilterTabsToTop();
  };

  return (
    <div className="galaxy-category-page">

      {/* ── TIÊU ĐỀ TRANG ─────────────────────────── */}
      <div className="category-hero">
        <div className="container">
          <h1>{pageTitle}</h1>
          {isSearchMode && (
            <p className="search-query-note">
              {searchKeyword
                ? `Đang hiển thị ${filteredProducts.length} kết quả phù hợp.`
                : 'Nhập từ khóa vào ô tìm kiếm trên header để bắt đầu.'}
            </p>
          )}
        </div>
      </div>

      {/* ── TABS DANH MỤC CON ─────────────────────── */}
      {config.subCategories.length > 0 && (
        <div className="sub-category-tabs">
          <div className="container sub-cat-inner">
            {config.subCategories.map(sub => (
              <button
                key={sub.id}
                className={`sub-cat-card ${activeSubCat === sub.id ? 'active' : ''}`}
                onClick={() => setActiveSubCat(sub.id)}
              >
                {sub.badge && <span className="badge-new-small">Mới</span>}
                <img
                  src={sub.img}
                  alt={sub.label}
                  onError={e => { e.target.onerror = null; e.target.src = `https://placehold.co/80x80/f4f4f4/999?text=${encodeURIComponent(sub.label)}`; }}
                />
                <span className="sub-cat-label">{sub.label}</span>
                {sub.desc && <span className="sub-cat-desc">{sub.desc}</span>}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── FILTER TABS (Tất cả | Galaxy S | Galaxy Z...) ─ */}
      <div className="filter-tabs-bar" ref={filterTabsBarRef}>
        <div className="filter-tabs-inner">
          {config.filterTabs.map(tab => (
            <button
              key={tab}
              className={`filter-tab-btn ${activeFilterTab === tab ? 'active' : ''}`}
              onClick={() => handleFilterTabClick(tab)}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* ── KHU VỰC CHÍNH ─────────────────────────── */}
      <div className="container category-main">

        {/* Toolbar */}
        <div className="category-toolbar">
          <div className="toolbar-left">
            <span className="filter-label">Bộ lọc</span>
            <span className="result-count">
              {loading ? '...' : `${filteredProducts.length} Kết quả`}
            </span>
          </div>
          <div className="toolbar-right">
            <span className="sort-label">Sắp xếp</span>
            <select
              className="sort-select"
              value={activeSort}
              onChange={e => setActiveSort(e.target.value)}
            >
              {SORT_OPTIONS.map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Chip bộ lọc */}
        <div className="filter-chips-row">
          {FILTER_CHIPS.map(chip => (
            <button key={chip} className="filter-chip">
              {chip} <span className="chip-arrow">∨</span>
            </button>
          ))}
        </div>

        {/* ── LOADING / ERROR ────────────────────── */}
        {loading && <div className="cat-loading">⏳ Đang tải sản phẩm từ server...</div>}
        {error   && <div className="cat-error">❌ {error}</div>}

        {/* ── HIỂN THỊ SẢN PHẨM ──────────────────── */}
        {!loading && !error && (
          <>
            {/* Chế độ "Tất cả": nhóm theo series */}
            {groupedBySeries ? (
              groupedBySeries.map(group => (
                <div key={group.name} className="series-section">
                  <div className="series-header">
                    <h2>
                      {group.name}
                      <span>{group.items.length} sản phẩm</span>
                    </h2>
                    <button
                      className="series-see-all"
                      onClick={() => handleFilterTabClick(group.name)}
                    >
                      Xem tất cả dòng {group.name} →
                    </button>
                  </div>
                  <ProductGrid products={group.items} />
                </div>
              ))
            ) : (
              /* Chế độ lọc 1 dòng cụ thể: lưới đơn */
              sortedProducts.length === 0 ? (
                <div className="cat-empty">
                  {isSearchMode
                    ? (searchKeyword
                        ? `Không tìm thấy sản phẩm phù hợp với "${searchKeyword}".`
                        : 'Vui lòng nhập từ khóa để tìm kiếm sản phẩm.')
                    : 'Không có sản phẩm nào trong dòng này.'}
                </div>
              ) : (
                <ProductGrid products={sortedProducts} />
              )
            )}
          </>
        )}
      </div>
    </div>
  );
}

// ─── COMPONENT LƯỚI SẢN PHẨM ────────────────────────────────────────────────
function ProductGrid({ products }) {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const [showLoginToast, setShowLoginToast] = React.useState(false);
  const [wishlist, setWishlist] = React.useState({});

  const toggleWishlist = (e, id) => {
    e.preventDefault();
    e.stopPropagation();
    setWishlist(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleBuyNow = (e, product) => {
    e.preventDefault();
    if (!isAuthenticated) { setShowLoginToast(true); return; }
    navigate(`/product/${product.id}`);
  };

  const getStockClass = (status) => {
    if (status === 'Hết hàng') return 'out-stock';
    if (status === 'Sắp hết')  return 'low-stock';
    return 'in-stock';
  };

  const getStockLabel = (status) => {
    if (status === 'Hết hàng') return 'Hết hàng';
    if (status === 'Sắp hết')  return 'Sắp hết hàng';
    return 'Còn hàng';
  };

  const getMockRating = (product) => {
    // Tạo rating giả dựa trên id hash
    const hash = (product.id || '').split('').reduce((a, c) => a + c.charCodeAt(0), 0);
    return (3.8 + (hash % 12) * 0.1).toFixed(1);
  };

  const getMockReviewCount = (product) => {
    const hash = (product.id || '').split('').reduce((a, c) => a + c.charCodeAt(0), 0);
    return 24 + (hash % 120);
  };

  const getStockBarWidth = (product) => {
    if (product.status === 'Hết hàng') return '0%';
    if (product.status === 'Sắp hết')  return '20%';
    const stock = Number(product.stock || 50);
    return `${Math.min(100, (stock / 100) * 100)}%`;
  };

  const getStockBarColor = (status) => {
    if (status === 'Hết hàng') return '#6b7280';
    if (status === 'Sắp hết')  return 'linear-gradient(90deg, #f59e0b, #ef4444)';
    return 'linear-gradient(90deg, #4ade80, #22c55e)';
  };

  return (
    <>
      <LoginToast
        visible={showLoginToast}
        message="Bạn phải đăng nhập mới mua hàng!"
        onClose={() => setShowLoginToast(false)}
      />
      <div className="product-grid-galaxy">
        {products.map(product => {
          const rating = getMockRating(product);
          const reviewCount = getMockReviewCount(product);
          const starFull = Math.floor(Number(rating));
          const stars = '★'.repeat(starFull) + (Number(rating) % 1 >= 0.5 ? '½' : '') + '☆'.repeat(5 - starFull - (Number(rating) % 1 >= 0.5 ? 1 : 0));

          return (
            <Link
              to={`/product/${product.id}`}
              key={product.id}
              className="galaxy-product-card"
            >
              {/* Badges */}
              {product.status === 'Sắp hết'  && <span className="card-badge soon">Sắp hết</span>}
              {product.status === 'Đang bán'  && <span className="card-badge new">Mới</span>}
              {product.status === 'Hết hàng'  && <span className="card-badge out">Hết hàng</span>}

              {/* Wishlist */}
              <button
                className="card-wishlist"
                onClick={(e) => toggleWishlist(e, product.id)}
                aria-label="Yêu thích"
              >
                {wishlist[product.id] ? '❤️' : '🤍'}
              </button>

              {/* Image */}
              <div className="card-img-wrap">
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  onError={e => {
                    e.target.onerror = null;
                    e.target.src = `https://placehold.co/300x300/0d1a30/4d7cc3?text=${encodeURIComponent(product.name || 'SP')}`;
                  }}
                />
              </div>

              {/* Stock bar */}
              <div className="card-stock-bar">
                <div className="bar-fill" style={{ width: getStockBarWidth(product), background: getStockBarColor(product.status) }} />
              </div>

              {/* Body */}
              <div className="card-body">
                {product.series && (
                  <span className="card-series-tag">{product.series}</span>
                )}
                <h3 className="card-name">{product.name}</h3>

                {/* Star rating */}
                <div className="card-rating">
                  <span className="stars">{stars}</span>
                  <span className="rating-count">({reviewCount})</span>
                </div>

                <div className="card-price-row">
                  <span className="card-price-from">Từ</span>
                  <span className="card-price">
                    {product.priceBase.toLocaleString('vi-VN')} ₫
                  </span>
                </div>

                <div className={`card-stock-status ${getStockClass(product.status)}`}>
                  {getStockLabel(product.status)}
                </div>
              </div>

              {/* Actions */}
              <div className="card-actions">
                <button className="btn-card-buy" onClick={(e) => handleBuyNow(e, product)}>
                  Mua ngay
                </button>
                <button
                  className="btn-card-detail"
                  onClick={e => { e.preventDefault(); navigate(`/product/${product.id}`); }}
                >
                  Chi tiết →
                </button>
              </div>
            </Link>
          );
        })}
      </div>
    </>
  );
}
