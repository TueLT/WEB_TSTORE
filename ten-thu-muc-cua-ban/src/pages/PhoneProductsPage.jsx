import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getProducts } from '../services/api';
import {
  GENERATED_BRAND_PHONES,
  GENERATED_BRAND_PHONES_MAP,
  PHONE_BRANDS,
} from '../data/PhoneBrandCatalog';
import { StarRatingDisplay } from '../components/StarRating';
import {
  getStoredProductRatingSummary,
  readFavoritePhoneIds,
  readProductRatingSummaries,
  writeFavoritePhoneIds,
} from '../utils/productRatings';
import LoginToast from '../components/LoginToast';
import useAuthStore from '../store/useAuthStore';
import useCartStore from '../store/useCartStore';

const SORT_OPTIONS = ['Bán chạy nhất', 'Mới nhất', 'Giá thấp đến cao', 'Giá cao đến thấp', 'Thương hiệu A-Z'];

const PRICE_FILTERS = [
  { id: 'all', label: 'Tất cả', min: 0, max: null },
  { id: 'under-10', label: 'Dưới 10 triệu', min: 0, max: 10000000 },
  { id: '10-20', label: '10 - 20 triệu', min: 10000000, max: 20000000 },
  { id: '20-30', label: '20 - 30 triệu', min: 20000000, max: 30000000 },
  { id: 'above-30', label: 'Trên 30 triệu', min: 30000000, max: null },
];

const STOCK_FILTERS = [
  { id: 'all', label: 'Tất cả tình trạng' },
  { id: 'in-stock', label: 'Còn hàng' },
  { id: 'low-stock', label: 'Sắp hết' },
  { id: 'out-stock', label: 'Hết hàng' },
];

const normalizeText = (value = '') =>
  String(value)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .trim();

const isPhoneCategory = (category = '') => normalizeText(category).includes('dien thoai');

const normalizeBrandSlug = (value = '') => {
  const slug = normalizeText(value).replace(/\s+/g, '-');

  if (!slug || slug === 'all') return 'all';
  if (slug.includes('samsung') || slug.includes('galaxy')) return 'samsung';
  if (slug.includes('apple') || slug.includes('iphone')) return 'apple';
  if (slug.includes('xiaomi') || slug.includes('redmi') || slug.includes('poco')) return 'xiaomi';
  if (slug.includes('oppo')) return 'oppo';
  if (slug.includes('vivo')) return 'vivo';
  if (slug.includes('realme')) return 'realme';
  if (slug.includes('nothing')) return 'nothing';

  return 'other';
};

const getReadableStatus = (product) => {
  const normalizedStatus = normalizeText(product?.status || '');

  if (normalizedStatus.includes('het')) return 'Hết hàng';
  if (normalizedStatus.includes('sap')) return 'Sắp hết';

  if (typeof product?.stock === 'number') {
    if (product.stock <= 0) return 'Hết hàng';
    if (product.stock <= 10) return 'Sắp hết';
  }

  return 'Đang bán';
};

const formatVnd = (value = 0) => `${Number(value || 0).toLocaleString('vi-VN')} đ`;

export default function PhoneProductsPage() {
  const { brandSlug } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const startCheckoutFromSingleItem = useCartStore((state) => state.startCheckoutFromSingleItem);
  const [remoteProducts, setRemoteProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeSeries, setActiveSeries] = useState('Tất cả');
  const [activeSort, setActiveSort] = useState(SORT_OPTIONS[0]);
  const [activePriceFilter, setActivePriceFilter] = useState('all');
  const [activeStockFilter, setActiveStockFilter] = useState('all');
  const [keyword, setKeyword] = useState('');
  const [customMinPrice, setCustomMinPrice] = useState(0);
  const [customMaxPrice, setCustomMaxPrice] = useState(0);
  const [ratingSummaries, setRatingSummaries] = useState(() => readProductRatingSummaries());
  const [favoriteIds, setFavoriteIds] = useState(() => readFavoritePhoneIds());
  const [showLoginToast, setShowLoginToast] = useState(false);

  const selectedBrandSlug = useMemo(() => {
    const normalizedRouteBrand = normalizeBrandSlug(brandSlug || 'all');
    const isKnownBrand = PHONE_BRANDS.some((brand) => brand.slug === normalizedRouteBrand);

    if (normalizedRouteBrand === 'all' || isKnownBrand) {
      return normalizedRouteBrand;
    }

    return 'all';
  }, [brandSlug]);

  useEffect(() => {
    let isMounted = true;

    window.scrollTo({ top: 0, behavior: 'auto' });
    setLoading(true);
    setError(null);

    getProducts()
      .then((response) => {
        if (!isMounted) return;

        const source = Array.isArray(response) ? response : [];
        const phones = source
          .filter((item) => isPhoneCategory(item?.category))
          .map((item) => ({
            ...item,
            brand: normalizeBrandSlug(item?.brand || item?.name || item?.series || 'samsung'),
            priceBase: item.priceBase || item.price || 0,
            features: Array.isArray(item.features) ? item.features : [],
          }));

        setRemoteProducts(phones);
      })
      .catch(() => {
        if (!isMounted) return;
        setError('Không thể tải danh sách điện thoại từ máy chủ. Vui lòng kiểm tra backend tại localhost:5000.');
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    const refreshLocalProductState = () => {
      setRatingSummaries(readProductRatingSummaries());
      setFavoriteIds(readFavoritePhoneIds());
    };

    window.addEventListener('storage', refreshLocalProductState);
    window.addEventListener('focus', refreshLocalProductState);

    return () => {
      window.removeEventListener('storage', refreshLocalProductState);
      window.removeEventListener('focus', refreshLocalProductState);
    };
  }, []);

  const allProducts = useMemo(() => {
    const mergedMap = new Map();

    [...remoteProducts, ...GENERATED_BRAND_PHONES].forEach((item) => {
      mergedMap.set(item.id, {
        ...item,
        brand: normalizeBrandSlug(item.brand || item.name || item.series || ''),
        priceBase: item.priceBase || item.price || 0,
      });
    });

    return Array.from(mergedMap.values());
  }, [remoteProducts]);

  const brandCountMap = useMemo(() => {
    const counts = { all: allProducts.length };

    allProducts.forEach((product) => {
      const normalizedBrand = normalizeBrandSlug(product.brand || product.name || product.series || '');
      counts[normalizedBrand] = (counts[normalizedBrand] || 0) + 1;
    });

    return counts;
  }, [allProducts]);

  const selectedBrandMeta = useMemo(() => {
    if (selectedBrandSlug === 'all') {
      return {
        name: 'Tất cả thương hiệu',
        highlight: 'Showroom đa thương hiệu cao cấp',
      };
    }

    return PHONE_BRANDS.find((brand) => brand.slug === selectedBrandSlug) || {
      name: 'Tất cả thương hiệu',
      highlight: 'Showroom đa thương hiệu cao cấp',
    };
  }, [selectedBrandSlug]);

  const productsByBrand = useMemo(() => {
    if (selectedBrandSlug === 'all') {
      return allProducts;
    }

    return allProducts.filter(
      (product) => normalizeBrandSlug(product.brand || product.name || product.series || '') === selectedBrandSlug
    );
  }, [allProducts, selectedBrandSlug]);

  const seriesTabs = useMemo(() => {
    const dynamicSeries = [...new Set(productsByBrand.map((item) => item.series).filter(Boolean))];
    return ['Tất cả', ...dynamicSeries];
  }, [productsByBrand]);

  const priceBounds = useMemo(() => {
    if (!productsByBrand.length) {
      return { min: 0, max: 50000000 };
    }

    const prices = productsByBrand
      .map((item) => Number(item.priceBase) || 0)
      .filter((value) => value >= 0);

    const min = Math.min(...prices);
    const max = Math.max(...prices);

    return {
      min,
      max,
    };
  }, [productsByBrand]);

  useEffect(() => {
    setActiveSeries('Tất cả');
    setActivePriceFilter('all');
    setActiveStockFilter('all');
    setCustomMinPrice(priceBounds.min);
    setCustomMaxPrice(priceBounds.max);
  }, [selectedBrandSlug, priceBounds.max, priceBounds.min]);

  useEffect(() => {
    if (!seriesTabs.includes(activeSeries)) {
      setActiveSeries('Tất cả');
    }
  }, [activeSeries, seriesTabs]);

  const normalizedKeyword = normalizeText(keyword);

  const filteredProducts = useMemo(() => {
    let result = [...productsByBrand];

    if (activeSeries !== 'Tất cả') {
      result = result.filter((product) => product.series === activeSeries);
    }

    if (normalizedKeyword) {
      result = result.filter((product) => {
        const searchable = normalizeText(
          `${product?.name || ''} ${product?.series || ''} ${product?.brand || ''}`
        );

        return searchable.includes(normalizedKeyword);
      });
    }

    if (activePriceFilter !== 'all') {
      const selectedFilter = PRICE_FILTERS.find((item) => item.id === activePriceFilter);

      if (selectedFilter) {
        result = result.filter((product) => {
          const price = Number(product.priceBase) || 0;
          const isOverMin = price >= selectedFilter.min;
          const isUnderMax = selectedFilter.max == null || price <= selectedFilter.max;

          return isOverMin && isUnderMax;
        });
      }
    }

    const minPrice = Math.max(0, Math.min(customMinPrice || 0, customMaxPrice || 0));
    const maxPrice = Math.max(customMinPrice || 0, customMaxPrice || 0);

    result = result.filter((product) => {
      const price = Number(product.priceBase) || 0;
      return price >= minPrice && price <= maxPrice;
    });

    if (activeStockFilter !== 'all') {
      result = result.filter((product) => {
        const readableStatus = getReadableStatus(product);

        if (activeStockFilter === 'in-stock') {
          return readableStatus === 'Đang bán';
        }

        if (activeStockFilter === 'low-stock') {
          return readableStatus === 'Sắp hết';
        }

        if (activeStockFilter === 'out-stock') {
          return readableStatus === 'Hết hàng';
        }

        return true;
      });
    }

    return result;
  }, [
    activePriceFilter,
    activeSeries,
    activeStockFilter,
    customMaxPrice,
    customMinPrice,
    normalizedKeyword,
    productsByBrand,
  ]);

  const sortedProducts = useMemo(() => {
    const cloned = [...filteredProducts];

    if (activeSort === 'Giá thấp đến cao') {
      return cloned.sort((a, b) => (a.priceBase || 0) - (b.priceBase || 0));
    }

    if (activeSort === 'Giá cao đến thấp') {
      return cloned.sort((a, b) => (b.priceBase || 0) - (a.priceBase || 0));
    }

    if (activeSort === 'Mới nhất') {
      return cloned.sort((a, b) => String(b.releaseDate || b.id).localeCompare(String(a.releaseDate || a.id)));
    }

    if (activeSort === 'Thương hiệu A-Z') {
      return cloned.sort((a, b) => {
        const brandA = normalizeBrandSlug(a.brand || a.name || '');
        const brandB = normalizeBrandSlug(b.brand || b.name || '');
        return brandA.localeCompare(brandB);
      });
    }

    return cloned;
  }, [activeSort, filteredProducts]);

  const buildQuickCheckoutItem = (product, detailRoute) => {
    const firstStorage = Array.isArray(product.storages) && product.storages.length > 0
      ? product.storages[0]
      : null;
    const firstColor = Array.isArray(product.colors) && product.colors.length > 0
      ? product.colors[0]
      : null;

    return {
      productId: product.id,
      name: product.name,
      brand: product.brand || normalizeBrandSlug(product.name || product.series || ''),
      series: product.series || '',
      category: product.category || 'Điện thoại',
      imageUrl: firstColor?.images?.[0] || product.imageUrl || '',
      detailPath: detailRoute,
      storageId: firstStorage?.id || 'standard',
      storageLabel: firstStorage?.label || 'Phiên bản tiêu chuẩn',
      colorId: firstColor?.id || 'default',
      colorName: firstColor?.name || 'Màu mặc định',
      sku: product.sku || '',
      price: Number(firstStorage?.price || product.priceBase || product.price || 0),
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

    writeFavoritePhoneIds(nextFavoriteIds);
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
      <section className="showroom-hero">
        <div className="container">
          <p className="showroom-kicker">PREMIUM PHONE SHOWROOM</p>
          <h1>{selectedBrandSlug === 'all' ? 'Không gian điện thoại đa thương hiệu' : `Bộ sưu tập ${selectedBrandMeta.name}`}</h1>
          <div className="brand-pills">
            <Link to="/phones" className={`brand-pill ${selectedBrandSlug === 'all' ? 'active' : ''}`}>
              Tất cả
              <span>{brandCountMap.all || 0}</span>
            </Link>

            {PHONE_BRANDS.map((brand) => (
              <Link
                key={brand.slug}
                to={`/phones/${brand.slug}`}
                className={`brand-pill ${selectedBrandSlug === brand.slug ? 'active' : ''}`}
              >
                {brand.name}
                <span>{brandCountMap[brand.slug] || 0}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <div className="container showroom-layout">
        <aside className="showroom-filters">
          <div className="filter-block">
            <h3>Tìm kiếm</h3>
            <input
              type="search"
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              placeholder="Nhập tên máy, dòng máy..."
              aria-label="Tìm kiếm điện thoại"
            />
          </div>

          <div className="filter-block">
            <h3>Khoảng giá</h3>
            <div className="chip-list">
              {PRICE_FILTERS.map((priceFilter) => (
                <button
                  key={priceFilter.id}
                  type="button"
                  className={`filter-chip ${activePriceFilter === priceFilter.id ? 'active' : ''}`}
                  onClick={() => setActivePriceFilter(priceFilter.id)}
                >
                  {priceFilter.label}
                </button>
              ))}
            </div>

            <div className="custom-price-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '8px' }}>
              <label>
                Từ
                <input
                  type="number"
                  min={priceBounds.min}
                  max={priceBounds.max}
                  value={customMinPrice}
                  onChange={(event) => setCustomMinPrice(Number(event.target.value) || 0)}
                />
              </label>

              <label>
                Đến
                <input
                  type="number"
                  min={priceBounds.min}
                  max={priceBounds.max}
                  value={customMaxPrice}
                  onChange={(event) => setCustomMaxPrice(Number(event.target.value) || 0)}
                />
              </label>
            </div>
          </div>

          <div className="filter-block">
            <h3>Tình trạng</h3>
            <div className="chip-list">
              {STOCK_FILTERS.map((stockFilter) => (
                <button
                  key={stockFilter.id}
                  type="button"
                  className={`filter-chip ${activeStockFilter === stockFilter.id ? 'active' : ''}`}
                  onClick={() => setActiveStockFilter(stockFilter.id)}
                >
                  {stockFilter.label}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-block">
            <h3>Dòng máy</h3>
            <div className="series-list">
              {seriesTabs.map((series) => (
                <button
                  key={series}
                  type="button"
                  className={`series-button ${activeSeries === series ? 'active' : ''}`}
                  onClick={() => setActiveSeries(series)}
                >
                  {series}
                </button>
              ))}
            </div>
          </div>
        </aside>

        <section className="showroom-results">
          <div className="results-toolbar">
            <div className="result-summary">
              <strong>{sortedProducts.length}</strong>
              <span>sản phẩm cho {selectedBrandMeta.name}</span>
            </div>

            <label className="sort-control">
              Sắp xếp
              <select value={activeSort} onChange={(event) => setActiveSort(event.target.value)}>
                {SORT_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {loading && <div className="state-card">Đang đồng bộ danh sách điện thoại...</div>}
          {error && <div className="state-card state-card--error">{error}</div>}

          {!loading && !error && (
            sortedProducts.length === 0 ? (
              <div className="state-card">Không tìm thấy điện thoại phù hợp với bộ lọc hiện tại.</div>
            ) : (
              <div className="showroom-grid">
                {sortedProducts.map((product) => {
                  const readableStatus = getReadableStatus(product);
                  const normalizedBrand = normalizeBrandSlug(product.brand || product.name || product.series || '');
                  const brandName = PHONE_BRANDS.find((brand) => brand.slug === normalizedBrand)?.name || 'Samsung';
                  const previewFeatures = Array.isArray(product.features) ? product.features.slice(0, 2) : [];
                  const hasDedicatedBrandDetail =
                    Boolean(GENERATED_BRAND_PHONES_MAP[product.id]);
                  const detailRoute = hasDedicatedBrandDetail
                    ? `/phones/${normalizedBrand}/${product.id}`
                    : `/product/${product.id}`;
                  const ratingSummary = getStoredProductRatingSummary(product, ratingSummaries);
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
                        <span className={`status-pill status-pill--${readableStatus === 'Đang bán' ? 'ready' : readableStatus === 'Sắp hết' ? 'low' : 'out'}`}>
                          {readableStatus}
                        </span>
                        <span className="brand-tag">{brandName}</span>
                      </div>

                      <div className="card-media">
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          onError={(event) => {
                            event.target.onerror = null;
                            event.target.src = `https://placehold.co/500x500/e9edf5/1a2238?text=${encodeURIComponent(product.name)}`;
                          }}
                        />
                      </div>

                      <div className="card-body">
                        <h3>{product.name}</h3>
                        <p className="series-name">{product.series || 'Điện thoại thông minh'}</p>

                        <div className="card-rating">
                          <StarRatingDisplay rating={ratingSummary.average} />
                          <span>
                            {ratingSummary.count > 0
                              ? `${ratingSummary.average.toFixed(1)} (${ratingSummary.count} đánh giá)`
                              : 'Chưa có đánh giá'}
                          </span>
                        </div>

                        {previewFeatures.length > 0 && (
                          <ul className="feature-list">
                            {previewFeatures.map((feature) => (
                              <li key={feature}>{feature}</li>
                            ))}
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
            )
          )}
        </section>
      </div>
    </div>
  );
}
