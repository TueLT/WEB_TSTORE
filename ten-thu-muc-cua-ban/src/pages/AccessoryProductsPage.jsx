import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  GENERATED_ACCESSORIES,
  ACCESSORY_CATEGORIES,
} from '../data/AccessoryCatalog';
import { getProducts } from '../services/api';
import LoginToast from '../components/LoginToast';
import useAuthStore from '../store/useAuthStore';
import useCartStore from '../store/useCartStore';
import {
  isAccessoryCategory,
  mergeProductsById,
  normalizeRemoteAccessoryProduct,
} from '../utils/catalogProductHelpers';

const SORT_OPTIONS = ['Bán chạy nhất', 'Mới nhất', 'Giá thấp đến cao', 'Giá cao đến thấp'];

const PRICE_FILTERS = [
  { id: 'all', label: 'Tất cả', min: 0, max: null },
  { id: 'under-500', label: 'Dưới 500.000 đ', min: 0, max: 500000 },
  { id: '500-1m', label: '500k – 1 triệu', min: 500000, max: 1000000 },
  { id: 'above-1m', label: 'Trên 1 triệu', min: 1000000, max: null },
];

const STOCK_FILTERS = [
  { id: 'all', label: 'Tất cả tình trạng' },
  { id: 'in-stock', label: 'Còn hàng' },
  { id: 'low-stock', label: 'Sắp hết' },
  { id: 'out-stock', label: 'Hết hàng' },
];

const normalizeText = (v = '') =>
  String(v).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();

const formatVnd = (v = 0) => `${Number(v || 0).toLocaleString('vi-VN')} đ`;
const FAVORITE_ACCESSORY_KEY = 'accessory-product-favorites';

const safeParseJson = (value, fallback) => {
  try {
    return JSON.parse(value) || fallback;
  } catch {
    return fallback;
  }
};

const readFavoriteAccessoryIds = () => {
  if (typeof window === 'undefined') return [];

  const favoriteIds = safeParseJson(window.localStorage.getItem(FAVORITE_ACCESSORY_KEY), []);
  return Array.isArray(favoriteIds) ? favoriteIds : [];
};

const writeFavoriteAccessoryIds = (favoriteIds) => {
  if (typeof window === 'undefined') return;

  window.localStorage.setItem(FAVORITE_ACCESSORY_KEY, JSON.stringify(favoriteIds || []));
};

const getReadableStatus = (product) => {
  if (typeof product?.stock === 'number') {
    if (product.stock <= 0) return 'Hết hàng';
    if (product.stock <= 10) return 'Sắp hết';
  }
  return 'Đang bán';
};

export default function AccessoryProductsPage() {
  const { accSlug } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const startCheckoutFromSingleItem = useCartStore((state) => state.startCheckoutFromSingleItem);
  const selectedSlug = accSlug || 'all';

  const [activeSort, setActiveSort] = useState(SORT_OPTIONS[0]);
  const [activePriceFilter, setActivePriceFilter] = useState('all');
  const [activeStockFilter, setActiveStockFilter] = useState('all');
  const [keyword, setKeyword] = useState('');
  const [favoriteIds, setFavoriteIds] = useState(() => readFavoriteAccessoryIds());
  const [showLoginToast, setShowLoginToast] = useState(false);
  const [remoteAccessories, setRemoteAccessories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    setLoading(true);
    setError('');

    getProducts()
      .then((response) => {
        if (!isMounted) return;

        const source = Array.isArray(response) ? response : [];
        setRemoteAccessories(
          source
            .filter((item) => isAccessoryCategory(item?.category))
            .map((item) => normalizeRemoteAccessoryProduct(item))
        );
      })
      .catch(() => {
        if (isMounted) {
          setRemoteAccessories([]);
          setError('Khong the dong bo san pham phu kien tu may chu. Dang hien thi catalog mau.');
        }
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    const refreshFavorites = () => {
      setFavoriteIds(readFavoriteAccessoryIds());
    };

    window.addEventListener('storage', refreshFavorites);
    window.addEventListener('focus', refreshFavorites);

    return () => {
      window.removeEventListener('storage', refreshFavorites);
      window.removeEventListener('focus', refreshFavorites);
    };
  }, []);

  const catMeta = useMemo(
    () => ACCESSORY_CATEGORIES.find((c) => c.slug === selectedSlug) || ACCESSORY_CATEGORIES[0],
    [selectedSlug]
  );

  const allAccessories = useMemo(
    () => mergeProductsById(remoteAccessories, GENERATED_ACCESSORIES.map(normalizeRemoteAccessoryProduct)),
    [remoteAccessories]
  );

  const accCountMap = useMemo(() => {
    const counts = { all: allAccessories.length };
    allAccessories.forEach((p) => {
      counts[p.accSlug] = (counts[p.accSlug] || 0) + 1;
    });
    return counts;
  }, [allAccessories]);

  const byCategory = useMemo(
    () => selectedSlug === 'all' ? allAccessories : allAccessories.filter((p) => p.accSlug === selectedSlug),
    [allAccessories, selectedSlug]
  );

  const filtered = useMemo(() => {
    let result = [...byCategory];

    if (keyword) {
      result = result.filter((p) => normalizeText(p.name + ' ' + p.series).includes(normalizeText(keyword)));
    }

    if (activePriceFilter !== 'all') {
      const f = PRICE_FILTERS.find((pf) => pf.id === activePriceFilter);
      if (f) result = result.filter((p) => p.priceBase >= f.min && (f.max == null || p.priceBase <= f.max));
    }

    if (activeStockFilter !== 'all') {
      result = result.filter((p) => {
        const status = getReadableStatus(p);
        if (activeStockFilter === 'in-stock') return status === 'Đang bán';
        if (activeStockFilter === 'low-stock') return status === 'Sắp hết';
        if (activeStockFilter === 'out-stock') return status === 'Hết hàng';
        return true;
      });
    }

    return result;
  }, [byCategory, keyword, activePriceFilter, activeStockFilter]);

  const sorted = useMemo(() => {
    const clone = [...filtered];
    if (activeSort === 'Giá thấp đến cao') return clone.sort((a, b) => a.priceBase - b.priceBase);
    if (activeSort === 'Giá cao đến thấp') return clone.sort((a, b) => b.priceBase - a.priceBase);
    if (activeSort === 'Mới nhất') return clone.sort((a, b) => String(b.id).localeCompare(String(a.id)));
    return clone;
  }, [filtered, activeSort]);

  const buildQuickCheckoutItem = (product, detailRoute) => {
    const firstStorage = Array.isArray(product.storages) && product.storages.length > 0 ? product.storages[0] : null;
    const firstColor = Array.isArray(product.colors) && product.colors.length > 0 ? product.colors[0] : null;

    return {
      productId: product.id,
      name: product.name,
      brand: product.brand || 'Samsung',
      series: product.series || '',
      category: product.category || product.accSlug || 'Phụ kiện',
      imageUrl: firstColor?.images?.[0] || product.imageUrl || '',
      detailPath: detailRoute,
      storageId: firstStorage?.id || 'standard',
      storageLabel: firstStorage?.label || 'Phiên bản tiêu chuẩn',
      colorId: firstColor?.id || 'default',
      colorName: firstColor?.name || 'Màu mặc định',
      sku: product.sku || '',
      price: Number(firstStorage?.price || product.priceBase || 0),
      stock: Number(product.stock || 0),
      qty: 1,
    };
  };

  const openProductDetail = (detailRoute) => {
    navigate(detailRoute);
  };

  const handleCardKeyDown = (event, detailRoute) => {
    if (event.target.closest('button, a, input, select, textarea')) {
      return;
    }

    if (event.key !== 'Enter' && event.key !== ' ') {
      return;
    }

    event.preventDefault();
    openProductDetail(detailRoute);
  };

  const handleToggleFavorite = (product, event) => {
    event.stopPropagation();

    const nextFavoriteIds = favoriteIds.includes(product.id)
      ? favoriteIds.filter((favoriteId) => favoriteId !== product.id)
      : [...favoriteIds, product.id];

    writeFavoriteAccessoryIds(nextFavoriteIds);
    setFavoriteIds(nextFavoriteIds);
  };

  const handleQuickBuy = (product, detailRoute, event) => {
    event.stopPropagation();

    if (!isAuthenticated) {
      setShowLoginToast(true);
      return;
    }

    if (Number(product.stock || 0) <= 0) {
      return;
    }

    startCheckoutFromSingleItem(buildQuickCheckoutItem(product, detailRoute));
    navigate('/checkout');
  };

  return (
    <div className="phone-showroom-page">
      <LoginToast
        visible={showLoginToast}
        message="Bạn phải đăng nhập mới thêm vào giỏ / mua hàng!"
        onClose={() => setShowLoginToast(false)}
      />
      {/* ────── HERO ────── */}
      <section className="showroom-hero">
        <div className="container">
          <p className="showroom-kicker">PREMIUM ACCESSORIES</p>
          <h1>{selectedSlug === 'all' ? 'Thế giới phụ kiện chính hãng' : `Phụ kiện ${catMeta.name}`}</h1>
          <p className="showroom-description">
            Khám phá phụ kiện chính hãng bảo hành 12 tháng — nâng tầm trải nghiệm công nghệ.
          </p>

          {/* Category pills */}
          <div className="brand-pills">
            {ACCESSORY_CATEGORIES.map((cat) => (
              <Link
                key={cat.slug}
                to={cat.slug === 'all' ? '/accessories' : `/accessories/${cat.slug}`}
                className={`brand-pill ${selectedSlug === cat.slug ? 'active' : ''}`}
              >
                {cat.name}
                <span>{accCountMap[cat.slug] || 0}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ────── LAYOUT ────── */}
      <div className="container showroom-layout">
        {/* Sidebar */}
        <aside className="showroom-filters">
          <div className="filter-block">
            <h3>Tìm kiếm</h3>
            <input
              type="search"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Nhập tên phụ kiện..."
              aria-label="Tìm kiếm phụ kiện"
            />
          </div>

          <div className="filter-block">
            <h3>Khoảng giá</h3>
            <div className="chip-list">
              {PRICE_FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={`filter-chip ${activePriceFilter === f.id ? 'active' : ''}`}
                  onClick={() => setActivePriceFilter(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-block">
            <h3>Tình trạng</h3>
            <div className="chip-list">
              {STOCK_FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={`filter-chip ${activeStockFilter === f.id ? 'active' : ''}`}
                  onClick={() => setActiveStockFilter(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <section className="showroom-results">
          <div className="results-toolbar">
            <div className="result-summary">
              <strong>{sorted.length}</strong>
              <span> phụ kiện</span>
            </div>
            <label className="sort-control">
              Sắp xếp
              <select value={activeSort} onChange={(e) => setActiveSort(e.target.value)}>
                {SORT_OPTIONS.map((o) => (
                  <option key={o} value={o}>{o}</option>
                ))}
              </select>
            </label>
          </div>

          {loading && <div className="state-card">Dang dong bo danh sach phu kien...</div>}
          {error && <div className="state-card state-card--error">{error}</div>}

          {sorted.length === 0 ? (
            <div className="state-card">Không tìm thấy phụ kiện phù hợp.</div>
          ) : (
            <div className="showroom-grid">
              {sorted.map((product) => {
                const status = getReadableStatus(product);
                const detailRoute = `/accessories/detail/${product.id}`;
                const isOutOfStock = Number(product.stock || 0) <= 0;
                const isFavorite = favoriteIds.includes(product.id);

                return (
                  <article
                    key={product.id}
                    className="showroom-card"
                    role="link"
                    tabIndex={0}
                    onClick={() => openProductDetail(detailRoute)}
                    onKeyDown={(event) => handleCardKeyDown(event, detailRoute)}
                  >
                    <div className="card-head">
                      <span className={`status-pill status-pill--${status === 'Đang bán' ? 'ready' : status === 'Sắp hết' ? 'low' : 'out'}`}>
                        {status}
                      </span>
                      <span className="brand-tag">{product.brand}</span>
                    </div>
                    <div className="card-media">
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        onError={(e) => {
                          e.target.src = `https://placehold.co/300x300/e9edf5/1a2238?text=${encodeURIComponent(product.name)}`;
                        }}
                      />
                    </div>
                    <div className="card-body">
                      <h3>{product.name}</h3>
                      <p className="series-name">{product.series}</p>
                      {product.features.slice(0, 2).length > 0 && (
                        <ul className="feature-list">
                          {product.features.slice(0, 2).map((f) => <li key={f}>{f}</li>)}
                        </ul>
                      )}
                      <p className="price">Từ {formatVnd(product.priceBase)}</p>
                    </div>
                    <div className="card-foot">
                      <button
                        type="button"
                        className={`card-action card-action--favorite ${isFavorite ? 'active' : ''}`}
                        aria-pressed={isFavorite}
                        onClick={(event) => handleToggleFavorite(product, event)}
                      >
                        <span className="favorite-heart" aria-hidden="true">♥</span>
                        {isFavorite ? 'Đã yêu thích' : 'Yêu thích'}
                      </button>
                      <button
                        type="button"
                        className="card-action card-action--buy"
                        disabled={isOutOfStock}
                        onClick={(event) => handleQuickBuy(product, detailRoute, event)}
                      >
                        {isOutOfStock ? 'Hết hàng' : 'Mua ngay'}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
