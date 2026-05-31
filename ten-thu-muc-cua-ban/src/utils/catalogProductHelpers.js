export const normalizeCatalogText = (value = '') =>
  String(value)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .trim();

export const isPhoneCategory = (category = '') =>
  normalizeCatalogText(category).includes('dien thoai');

export const isAccessoryCategory = (category = '') => {
  const normalizedCategory = normalizeCatalogText(category);
  return normalizedCategory.includes('phu kien') || normalizedCategory.includes('accessory');
};

export const normalizeBrandSlug = (value = '') => {
  const slug = normalizeCatalogText(value).replace(/\s+/g, '-');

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

export const inferAccessorySlug = (product = {}) => {
  const searchable = normalizeCatalogText(
    `${product.accSlug || ''} ${product.series || ''} ${product.category || ''} ${product.name || ''}`
  );

  if (searchable.includes('tai nghe') || searchable.includes('buds') || searchable.includes('audio') || searchable.includes('earbuds')) {
    return 'tai-nghe';
  }

  if (searchable.includes('day') || searchable.includes('cap') || searchable.includes('cable') || searchable.includes('usb')) {
    return 'day-sac';
  }

  if (searchable.includes('pin') || searchable.includes('powerbank') || searchable.includes('power bank')) {
    return 'pin-du-phong';
  }

  if (searchable.includes('op lung') || searchable.includes('case') || searchable.includes('cover')) {
    return 'op-lung';
  }

  if (searchable.includes('sac') || searchable.includes('adapter') || searchable.includes('charger')) {
    return 'sac';
  }

  return 'all';
};

const getProductPrice = (product = {}) => Number(product.priceBase || product.price || 0);

const getProductImage = (product = {}) => product.imageUrl || product.colors?.[0]?.images?.[0] || '';

const withFallbackVariants = (product = {}) => {
  const priceBase = getProductPrice(product);
  const imageUrl = getProductImage(product);

  return {
    ...product,
    imageUrl,
    priceBase,
    features: Array.isArray(product.features) ? product.features : [],
    storages:
      Array.isArray(product.storages) && product.storages.length > 0
        ? product.storages
        : [{ id: 'standard', label: 'Phien ban tieu chuan', price: priceBase }],
    colors:
      Array.isArray(product.colors) && product.colors.length > 0
        ? product.colors
        : [{ id: 'default', name: 'Mac dinh', hex: '#242424', images: imageUrl ? [imageUrl] : [] }],
  };
};

export const normalizeRemotePhoneProduct = (product = {}) =>
  withFallbackVariants({
    ...product,
    brand: normalizeBrandSlug(product.brand || product.name || product.series || 'samsung'),
    category: product.category || 'Dien thoai',
  });

export const normalizeRemoteAccessoryProduct = (product = {}) =>
  withFallbackVariants({
    ...product,
    accSlug: inferAccessorySlug(product),
    brand: product.brand || 'Samsung',
    series: product.series || 'Phu kien',
    category: product.category || 'Phu kien',
  });

export const mergeProductsById = (...productGroups) => {
  const mergedMap = new Map();

  productGroups.flat().forEach((product) => {
    if (product?.id) {
      mergedMap.set(product.id, product);
    }
  });

  return Array.from(mergedMap.values());
};
