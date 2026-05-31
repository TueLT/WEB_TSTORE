import React, { useMemo, useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { GENERATED_BRAND_PHONES, GENERATED_BRAND_PHONES_MAP } from '../data/PhoneBrandCatalog';
import '../styles/main.scss';

const COMPARE_PAGE_LIMIT = 3;

const normalizeText = (value = '') =>
  String(value)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();

const formatVnd = (value = 0) => `${Number(value || 0).toLocaleString('vi-VN')}đ`;

const BRAND_SPEC_PRESETS = {
  samsung: {
    chipset: 'Snapdragon flagship 5G',
    display: 'Dynamic AMOLED 2X, 120Hz',
    camera: 'Camera đa ống kính AI',
    battery: 'Pin lớn tối ưu AI',
    os: 'Android với One UI',
    connectivity: '5G, Wi-Fi 7, Bluetooth 5.4, NFC',
    ram: '12 GB',
  },
  apple: {
    chipset: 'Apple A18 series',
    display: 'Super Retina XDR OLED, 120Hz',
    camera: 'Hệ thống camera Pro với Smart HDR',
    battery: 'Pin tối ưu cho 1 ngày sử dụng',
    os: 'iOS',
    connectivity: '5G, Wi-Fi 7, Bluetooth 5.4, NFC',
    ram: '8 GB',
  },
  xiaomi: {
    chipset: 'Snapdragon 8 series',
    display: 'AMOLED, tần số quét cao',
    camera: 'Camera Leica / AI imaging',
    battery: 'Pin 5000mAh+ và sạc nhanh',
    os: 'Android với HyperOS',
    connectivity: '5G, Wi-Fi 7, Bluetooth 5.4, NFC',
    ram: '12 GB',
  },
  oppo: {
    chipset: 'Snapdragon flagship',
    display: 'AMOLED cong, 120Hz',
    camera: 'Camera chân dung Hasselblad',
    battery: 'Pin 5000mAh+ và sạc nhanh SuperVOOC',
    os: 'Android với ColorOS',
    connectivity: '5G, Wi-Fi 7, Bluetooth 5.4, NFC',
    ram: '12 GB',
  },
  vivo: {
    chipset: 'Dimensity flagship',
    display: 'AMOLED, 120Hz',
    camera: 'Camera ZEISS portrait',
    battery: 'Pin 5000mAh+ và sạc nhanh',
    os: 'Android với Funtouch OS',
    connectivity: '5G, Wi-Fi 7, Bluetooth 5.4, NFC',
    ram: '12 GB',
  },
  realme: {
    chipset: 'Snapdragon / Dimensity hiệu năng cao',
    display: 'AMOLED, 120Hz, độ sáng cao',
    camera: 'Camera AI đa tình huống',
    battery: 'Pin 5500-6000mAh, sạc nhanh',
    os: 'Android với realme UI',
    connectivity: '5G, Wi-Fi 6/7, Bluetooth 5.4, NFC',
    ram: '12 GB',
  },
  nothing: {
    chipset: 'Snapdragon tối ưu Nothing OS',
    display: 'AMOLED, 120Hz',
    camera: 'Camera tele + AI processing',
    battery: 'Pin 5000mAh và sạc nhanh',
    os: 'Android với Nothing OS',
    connectivity: '5G, Wi-Fi 6E, Bluetooth 5.3, NFC',
    ram: '12 GB',
  },
  default: {
    chipset: 'Chipset hiệu năng cao',
    display: 'AMOLED, tần số quét cao',
    camera: 'Camera AI thông minh',
    battery: 'Pin lớn và sạc nhanh',
    os: 'Android',
    connectivity: '5G, Wi-Fi, Bluetooth, NFC',
    ram: '8 GB',
  },
};

const findFeatureByKeywords = (features = [], keywords = []) => {
  const normalizedKeywords = keywords.map((keyword) => normalizeText(keyword));

  return (
    features.find((feature) => {
      const normalizedFeature = normalizeText(feature);
      return normalizedKeywords.some((keyword) => normalizedFeature.includes(keyword));
    }) || ''
  );
};

const getStorageAndRam = (storageLabel = '') => {
  const parts = String(storageLabel)
    .split('|')
    .map((part) => part.trim())
    .filter(Boolean);

  return {
    storage: parts[0] || 'Đang cập nhật',
    ram: parts[1] || 'Đang cập nhật',
  };
};

const getProductImage = (product) =>
  product?.colors?.[0]?.images?.[0] ||
  product?.imageUrl ||
  `https://placehold.co/360x360/f1f4fb/1d2b46?text=${encodeURIComponent(product?.name || 'Phone')}`;

const getScreenSize = (displaySpec = '') => {
  const match = String(displaySpec).match(/(\d+(?:[.,]\d+)?)\s*(?:"|inch|inches)/i);
  return match ? `${match[1].replace(',', '.')} inches` : displaySpec;
};

const buildPhoneSpecs = (product) => {
  const specPreset = BRAND_SPEC_PRESETS[product.brand] || BRAND_SPEC_PRESETS.default;
  const extendedSpecs = product.extendedSpecs || {};
  const storageRam = getStorageAndRam(product.storages?.[0]?.label || '');
  const features = Array.isArray(product.features) ? product.features : [];

  const displaySpec =
    findFeatureByKeywords(features, ['man hinh', 'display', 'oled', 'amoled', '120hz']) ||
    extendedSpecs.display ||
    specPreset.display;
  const cameraSpec = findFeatureByKeywords(features, ['camera']) || specPreset.camera;
  const batterySpec = findFeatureByKeywords(features, ['pin']) || extendedSpecs.battery || specPreset.battery;

  return {
    screenSize: getScreenSize(displaySpec),
    display: displaySpec,
    refreshRate: extendedSpecs.refreshRate || '120Hz',
    chipset: extendedSpecs.chipset || specPreset.chipset,
    ram: storageRam.ram === 'Đang cập nhật' ? specPreset.ram : storageRam.ram,
    storage: storageRam.storage,
    rearCamera: cameraSpec,
    frontCamera: extendedSpecs.frontCamera || 'Đang cập nhật',
    battery: batterySpec,
    charging: extendedSpecs.charging || 'Sạc nhanh',
    os: extendedSpecs.os || specPreset.os,
    connectivity: specPreset.connectivity,
    waterResistance: extendedSpecs.waterResistance || 'Đang cập nhật',
    warranty: '12 tháng chính hãng',
  };
};

const SPEC_GROUPS = [
  {
    title: 'Thông tin cơ bản',
    rows: [
      ['Kích thước màn hình', 'screenSize'],
      ['Công nghệ màn hình', 'display'],
      ['Tần số quét', 'refreshRate'],
      ['Hệ điều hành', 'os'],
      ['Bảo hành', 'warranty'],
    ],
  },
  {
    title: 'Hiệu năng và bộ nhớ',
    rows: [
      ['Chip xử lý', 'chipset'],
      ['RAM', 'ram'],
      ['Bộ nhớ trong', 'storage'],
    ],
  },
  {
    title: 'Camera và pin',
    rows: [
      ['Camera sau', 'rearCamera'],
      ['Camera trước', 'frontCamera'],
      ['Dung lượng pin', 'battery'],
      ['Công nghệ sạc', 'charging'],
    ],
  },
  {
    title: 'Kết nối và độ bền',
    rows: [
      ['Kết nối', 'connectivity'],
      ['Kháng nước', 'waterResistance'],
    ],
  },
];

export default function PhoneComparePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [compareSearch, setCompareSearch] = useState('');

  const selectedIds = useMemo(
    () =>
      (searchParams.get('ids') || '')
        .split(',')
        .map((id) => id.trim())
        .filter(Boolean)
        .slice(0, COMPARE_PAGE_LIMIT),
    [searchParams]
  );

  const selectedProducts = useMemo(
    () => selectedIds.map((id) => GENERATED_BRAND_PHONES_MAP[id]).filter(Boolean),
    [selectedIds]
  );

  const productSpecs = useMemo(
    () =>
      selectedProducts.reduce((map, product) => {
        map[product.id] = buildPhoneSpecs(product);
        return map;
      }, {}),
    [selectedProducts]
  );

  const compareSlots = useMemo(
    () => Array.from({ length: COMPARE_PAGE_LIMIT }, (_, index) => selectedProducts[index] || null),
    [selectedProducts]
  );

  const pickerProducts = useMemo(() => {
    const normalizedSearch = normalizeText(compareSearch);

    return GENERATED_BRAND_PHONES.filter((item) => {
      if (selectedIds.includes(item.id)) {
        return false;
      }

      if (!normalizedSearch) {
        return true;
      }

      const searchableText = normalizeText(
        `${item.name || ''} ${item.series || ''} ${item.brand || ''} ${(item.features || []).join(' ')}`
      );

      return searchableText.includes(normalizedSearch);
    }).slice(0, 16);
  }, [compareSearch, selectedIds]);

  if (selectedProducts.length === 0) {
    return <Navigate to="/phones" replace />;
  }

  const titleNames = selectedProducts.map((product) => product.name).join(' và ');

  const handleRemove = (productId) => {
    const nextIds = selectedProducts.map((product) => product.id).filter((id) => id !== productId);

    if (nextIds.length === 0) {
      navigate('/phones');
      return;
    }

    setSearchParams({ ids: nextIds.join(',') });
  };

  const handleOpenPicker = () => {
    if (selectedProducts.length >= COMPARE_PAGE_LIMIT) {
      return;
    }

    setCompareSearch('');
    setIsPickerOpen(true);
  };

  const handleAddProduct = (productId) => {
    const nextIds = [...selectedProducts.map((product) => product.id), productId].slice(0, COMPARE_PAGE_LIMIT);
    setSearchParams({ ids: nextIds.join(',') });
    setCompareSearch('');

    if (nextIds.length >= COMPARE_PAGE_LIMIT) {
      setIsPickerOpen(false);
    }
  };

  return (
    <div className="phone-compare-page">
      <div className="container compare-page-shell">
        <h1>
          So Sánh <strong>{titleNames}</strong>
        </h1>

        <section className="compare-product-hero">
          <div className="compare-hero-spacer" aria-hidden="true" />
          {compareSlots.map((product, index) => {
            if (!product) {
              return (
                <button
                  key={`add-slot-${index}`}
                  type="button"
                  className="compare-add-column"
                  onClick={handleOpenPicker}
                >
                  <svg viewBox="0 0 180 180" aria-hidden="true">
                    <rect x="24" y="18" width="86" height="132" rx="6" fill="none" stroke="currentColor" strokeWidth="8" />
                    <rect x="114" y="66" width="42" height="84" rx="6" fill="none" stroke="currentColor" strokeWidth="8" />
                    <circle cx="67" cy="132" r="7" fill="currentColor" />
                    <circle cx="135" cy="132" r="6" fill="currentColor" />
                  </svg>
                  <strong>Thêm sản phẩm để so sánh</strong>
                </button>
              );
            }

            const salePrice = Number(product.priceBase || 0);
            const upgradePrice = Math.max(0, salePrice - 2000000);
            const oldPrice = Math.round((salePrice * 1.08) / 10000) * 10000;

            return (
              <article className="compare-product-column" key={product.id}>
                <button type="button" className="compare-page-remove" onClick={() => handleRemove(product.id)}>
                  ×
                </button>
                <img
                  src={getProductImage(product)}
                  alt={product.name}
                  onError={(event) => {
                    event.target.onerror = null;
                    event.target.src = `https://placehold.co/360x360/f1f4fb/1d2b46?text=${encodeURIComponent(product.name)}`;
                  }}
                />
                <h2>{product.name}</h2>
                <div className="compare-price-block">
                  <p>
                    Giá bán: <strong>{formatVnd(salePrice)}</strong>
                    <span>{formatVnd(oldPrice)}</span>
                  </p>
                  <p>
                    Giá lên đời: <strong>{formatVnd(upgradePrice)}</strong>
                  </p>
                </div>
                <div className="compare-promo">
                  {product.brand === 'oppo'
                    ? 'Tặng data 5G 100GB/30 ngày và 5 km khác'
                    : 'QT.VCH.05 và 5 km khác'}
                </div>
                <Link to={`/phones/${product.brand}/${product.id}`} className="compare-buy-button">
                  Mua ngay
                </Link>
              </article>
            );
          })}
        </section>

        <section className="compare-specs-section">
          {SPEC_GROUPS.map((group) => (
            <article className="compare-spec-group" key={group.title}>
              <h3>{group.title}</h3>
              <div className="compare-spec-table">
                {group.rows.map(([label, key]) => (
                  <div className="compare-spec-row" key={key}>
                    <div className="compare-spec-label">{label}</div>
                    {compareSlots.map((product, index) => (
                      <div
                        className={`compare-spec-value ${product ? '' : 'compare-spec-value--empty'}`}
                        key={`${key}-${product?.id || `empty-${index}`}`}
                      >
                        {product ? productSpecs[product.id]?.[key] || 'Đang cập nhật' : ''}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </article>
          ))}
        </section>
      </div>

      {isPickerOpen && (
        <div className="compare-page-picker-backdrop" onClick={() => setIsPickerOpen(false)}>
          <div className="compare-page-picker" role="dialog" aria-label="Chọn sản phẩm so sánh" onClick={(event) => event.stopPropagation()}>
            <div className="compare-page-picker-head">
              <div>
                <h2>Chọn sản phẩm so sánh</h2>
                <p>Đã chọn {selectedProducts.length}/{COMPARE_PAGE_LIMIT} sản phẩm</p>
              </div>
              <button type="button" aria-label="Đóng chọn sản phẩm" onClick={() => setIsPickerOpen(false)}>
                ×
              </button>
            </div>

            <label className="compare-page-search">
              <span>Tìm sản phẩm</span>
              <input
                type="search"
                value={compareSearch}
                autoFocus
                placeholder="Nhập tên sản phẩm muốn so sánh"
                onChange={(event) => setCompareSearch(event.target.value)}
              />
            </label>

            <div className="compare-page-picker-list">
              {pickerProducts.length === 0 && <p className="compare-page-empty">Không tìm thấy sản phẩm phù hợp.</p>}

              {pickerProducts.map((product) => (
                <article className="compare-page-picker-row" key={product.id}>
                  <img
                    src={getProductImage(product)}
                    alt={product.name}
                    onError={(event) => {
                      event.target.onerror = null;
                      event.target.src = `https://placehold.co/120x120/f1f4fb/1d2b46?text=${encodeURIComponent(product.name)}`;
                    }}
                  />
                  <div>
                    <h3>{product.name}</h3>
                    <p>{formatVnd(product.priceBase)}</p>
                  </div>
                  <button type="button" onClick={() => handleAddProduct(product.id)}>
                    Chọn
                  </button>
                </article>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
