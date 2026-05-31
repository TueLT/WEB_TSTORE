import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const accPage = path.join(__dirname, 'src', 'pages', 'AccessoryProductsPage.jsx');
let content = fs.readFileSync(accPage, 'utf8');

// The file has basic structure from PhoneProductsPage, but we need to:
// 1. Swap PHONE_BRANDS for ACCESSORY_CATEGORIES
// 2. Change `brand` mapping to `accCat`
// 3. Remove dependencies on GENERATED_BRAND_PHONES and map

// Because replacing line-by-line is complex, let's just write the complete component code.
const newComponentCode = `import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getProducts } from '../services/api';

const ACCESSORY_CATEGORIES = [
  { slug: 'all', name: 'Tất cả phụ kiện' },
  { slug: 'sac', name: 'Nhóm Sạc' },
  { prefix: 'tai nghe', slug: 'tai-nghe', name: 'Tai nghe' },
  { prefix: 'dây sạc', slug: 'day-sac', name: 'Dây cáp' },
  { prefix: 'pin dự phòng', slug: 'pin-du-phong', name: 'Pin dự phòng' },
  { prefix: 'ốp', slug: 'op-lung', name: 'Bao da & Ốp lưng' },
];

const SORT_OPTIONS = ['Bán chạy nhất', 'Mới nhất', 'Giá thấp đến cao', 'Giá cao đến thấp'];

const PRICE_FILTERS = [
  { id: 'all', label: 'Tất cả', min: 0, max: null },
  { id: 'under-500', label: 'Dưới 500,000 đ', min: 0, max: 500000 },
  { id: '500-1m', label: '500k - 1 triệu', min: 500000, max: 1000000 },
  { id: 'above-1m', label: 'Trên 1 triệu', min: 1000000, max: null },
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
    .replace(/[\\u0300-\\u036f]/g, '')
    .trim();

const isAccessoryCategory = (category = '') => normalizeText(category).includes('phu kien');

const getAccSlugFromSeries = (series = '') => {
  const norm = normalizeText(series);
  if (norm.includes('tai nghe') || norm.includes('buds')) return 'tai-nghe';
  if (norm.includes('day') || norm.includes('cap')) return 'day-sac';
  if (norm.includes('pin') || norm.includes('du phong')) return 'pin-du-phong';
  if (norm.includes('op') || norm.includes('bao da')) return 'op-lung';
  if (norm.includes('sac') || norm.includes('adapter')) return 'sac';
  return 'other';
};

const getReadableStatus = (product) => {
  if (typeof product?.stock === 'number') {
    if (product.stock <= 0) return 'Hết hàng';
    if (product.stock <= 10) return 'Sắp hết';
  }
  return 'Đang bán';
};

const formatVnd = (value = 0) => \`\${Number(value || 0).toLocaleString('vi-VN')} đ\`;

export default function AccessoryProductsPage() {
  const { accSlug } = useParams();
  const [remoteProducts, setRemoteProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [activeSort, setActiveSort] = useState(SORT_OPTIONS[0]);
  const [activePriceFilter, setActivePriceFilter] = useState('all');
  const [activeStockFilter, setActiveStockFilter] = useState('all');
  const [keyword, setKeyword] = useState('');

  const selectedAccSlug = useMemo(() => {
    return accSlug || 'all';
  }, [accSlug]);

  useEffect(() => {
    let isMounted = true;
    window.scrollTo({ top: 0, behavior: 'auto' });
    setLoading(true);

    getProducts()
      .then((response) => {
        if (!isMounted) return;
        const source = Array.isArray(response) ? response : [];
        const accessories = source
          .filter((item) => isAccessoryCategory(item?.category))
          .map((item) => ({
            ...item,
            accSlug: getAccSlugFromSeries(item?.series || item?.name || ''),
            priceBase: item.priceBase || item.price || 0,
            features: Array.isArray(item.features) ? item.features : [],
          }));
        setRemoteProducts(accessories);
      })
      .catch(() => {
        if (isMounted) setError('Không thể tải danh sách phụ kiện.');
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => { isMounted = false; };
  }, []);

  const allProducts = useMemo(() => remoteProducts, [remoteProducts]);

  const accCountMap = useMemo(() => {
    const counts = { all: allProducts.length };
    allProducts.forEach((product) => {
      counts[product.accSlug] = (counts[product.accSlug] || 0) + 1;
    });
    return counts;
  }, [allProducts]);

  const selectedAccMeta = useMemo(() => {
    if (selectedAccSlug === 'all') return { name: 'Phụ kiện công nghệ', headline: 'Thế giới phụ kiện chính hãng' };
    return ACCESSORY_CATEGORIES.find((c) => c.slug === selectedAccSlug) || { name: 'Phụ kiện', headline: 'Thế giới phụ kiện chính hãng' };
  }, [selectedAccSlug]);

  const productsByCategory = useMemo(() => {
    if (selectedAccSlug === 'all') return allProducts;
    return allProducts.filter((product) => product.accSlug === selectedAccSlug);
  }, [allProducts, selectedAccSlug]);

  const filteredProducts = useMemo(() => {
    let result = [...productsByCategory];

    if (keyword) {
      result = result.filter((product) => normalizeText(product.name).includes(normalizeText(keyword)));
    }

    if (activePriceFilter !== 'all') {
      const selectedFilter = PRICE_FILTERS.find((item) => item.id === activePriceFilter);
      if (selectedFilter) {
        result = result.filter((product) => {
          const price = Number(product.priceBase) || 0;
          return price >= selectedFilter.min && (selectedFilter.max == null || price <= selectedFilter.max);
        });
      }
    }

    if (activeStockFilter !== 'all') {
      result = result.filter((product) => {
        const readableStatus = getReadableStatus(product);
        if (activeStockFilter === 'in-stock') return readableStatus === 'Đang bán';
        if (activeStockFilter === 'low-stock') return readableStatus === 'Sắp hết';
        if (activeStockFilter === 'out-stock') return readableStatus === 'Hết hàng';
        return true;
      });
    }

    return result;
  }, [activePriceFilter, activeStockFilter, keyword, productsByCategory]);

  const sortedProducts = useMemo(() => {
    const cloned = [...filteredProducts];
    if (activeSort === 'Giá thấp đến cao') return cloned.sort((a, b) => a.priceBase - b.priceBase);
    if (activeSort === 'Giá cao đến thấp') return cloned.sort((a, b) => b.priceBase - a.priceBase);
    if (activeSort === 'Mới nhất') return cloned.sort((a, b) => String(b.id).localeCompare(String(a.id)));
    return cloned;
  }, [activeSort, filteredProducts]);

  return (
    <div className="phone-showroom-page">
      <section className="showroom-hero">
        <div className="container">
          <p className="showroom-kicker">PREMIUM ACCESSORIES</p>
          <h1>{selectedAccSlug === 'all' ? selectedAccMeta.headline : \`Phụ kiện \${selectedAccMeta.name}\`}</h1>
          <p className="showroom-description">
            Khám phá trọn bộ phụ kiện thông minh giúp nâng tầm trải nghiệm thiết bị công nghệ của bạn. Bảo hành chính hãng 12 tháng.
          </p>

          <div className="brand-pills">
            {ACCESSORY_CATEGORIES.map((cat) => (
              <Link
                key={cat.slug}
                to={cat.slug === 'all' ? '/accessories' : \`/accessories/\${cat.slug}\`}
                className={\`brand-pill \${selectedAccSlug === cat.slug ? 'active' : ''}\`}
              >
                {cat.name}
                <span>{accCountMap[cat.slug] || 0}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <div className="container showroom-layout">
        <aside className="showroom-filters">
          <div className="filter-block">
            <h3>Tìm kiếm</h3>
            <input type="search" value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="Nhập tên phụ kiện..." />
          </div>

          <div className="filter-block">
            <h3>Khoảng giá</h3>
            <div className="chip-list">
              {PRICE_FILTERS.map((f) => (
                <button key={f.id} type="button" className={\`filter-chip \${activePriceFilter === f.id ? 'active' : ''}\`} onClick={() => setActivePriceFilter(f.id)}>
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-block">
            <h3>Tình trạng</h3>
            <div className="chip-list">
              {STOCK_FILTERS.map((f) => (
                <button key={f.id} type="button" className={\`filter-chip \${activeStockFilter === f.id ? 'active' : ''}\`} onClick={() => setActiveStockFilter(f.id)}>
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        </aside>

        <section className="showroom-results">
          <div className="results-toolbar">
            <div className="result-summary">
              <strong>{sortedProducts.length}</strong>
              <span>phụ kiện tìm thấy</span>
            </div>
            <label className="sort-control">
              Sắp xếp
              <select value={activeSort} onChange={(e) => setActiveSort(e.target.value)}>
                {SORT_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            </label>
          </div>

          {loading ? <div className="state-card">Đang tải danh sách...</div> : 
           error ? <div className="state-card state-card--error">{error}</div> :
           sortedProducts.length === 0 ? <div className="state-card">Không tìm thấy phụ kiện phù hợp.</div> : (
              <div className="showroom-grid">
                {sortedProducts.map((product) => {
                  const readableStatus = getReadableStatus(product);
                  return (
                    <Link to={\`/product/\${product.id}\`} key={product.id} className="showroom-card">
                      <div className="card-head">
                        <span className={\`status-pill status-pill--\${readableStatus === 'Đang bán' ? 'ready' : readableStatus === 'Sắp hết' ? 'low' : 'out'}\`}>
                          {readableStatus}
                        </span>
                        <span className="brand-tag">{product.brand || 'Samsung'}</span>
                      </div>
                      <div className="card-media">
                        <img src={product.imageUrl} alt={product.name} onError={(e) => { e.target.src = \`https://placehold.co/300x300/e9edf5/1a2238?text=\${encodeURIComponent(product.name)}\`; }} />
                      </div>
                      <div className="card-body">
                        <h3>{product.name}</h3>
                        <p className="series-name">{product.series || 'Phụ kiện'}</p>
                        <p className="price">{formatVnd(product.priceBase)}</p>
                      </div>
                      <div className="card-foot">
                        <span>Chi tiết</span>
                        <span>Mua ngay</span>
                      </div>
                    </Link>
                  );
                })}
              </div>
          )}
        </section>
      </div>
    </div>
  );
}
`;

fs.writeFileSync(accPage, newComponentCode, 'utf8');
console.log('Rebuilt AccessoryProductsPage successfully');
