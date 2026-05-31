import { recordProductView } from '../services/api';

const BEHAVIOR_STORAGE_KEY = 'tstore-recommendation-behavior';
const BEHAVIOR_SESSION_KEY = 'tstore-recommendation-session-id';
const BEHAVIOR_VIEW_DEDUPE_KEY = 'tstore-product-view-dedupe';
const MAX_RECENT_PRODUCTS = 24;
const PRODUCT_VIEW_DEDUPE_MS = 5000;

const hasBrowserStorage = () => typeof window !== 'undefined' && Boolean(window.localStorage);

const safeParseJson = (value, fallback) => {
  try {
    const parsed = JSON.parse(value);
    return parsed || fallback;
  } catch {
    return fallback;
  }
};

const toSafeNumber = (value, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const normalizeFeatureList = (features) =>
  Array.isArray(features) ? features.slice(0, 4).map((feature) => String(feature || '').trim()).filter(Boolean) : [];

const normalizeBehaviorProduct = (product = {}) => {
  const id = String(product.productId || product.id || '').trim();

  if (!id) {
    return null;
  }

  return {
    id,
    name: String(product.name || '').trim(),
    brand: String(product.brand || '').trim(),
    series: String(product.series || '').trim(),
    category: String(product.category || product.accSlug || '').trim(),
    price: toSafeNumber(product.priceBase || product.price, 0),
    features: normalizeFeatureList(product.features),
    status: String(product.status || '').trim(),
    qty: Math.max(1, toSafeNumber(product.qty, 1)),
  };
};

const readBehaviorStore = () => {
  if (!hasBrowserStorage()) {
    return {
      recentViews: [],
    };
  }

  const storedValue = safeParseJson(window.localStorage.getItem(BEHAVIOR_STORAGE_KEY), {});

  return {
    recentViews: Array.isArray(storedValue.recentViews) ? storedValue.recentViews : [],
  };
};

const writeBehaviorStore = (store) => {
  if (!hasBrowserStorage()) return;

  window.localStorage.setItem(
    BEHAVIOR_STORAGE_KEY,
    JSON.stringify({
      recentViews: Array.isArray(store.recentViews) ? store.recentViews.slice(0, MAX_RECENT_PRODUCTS) : [],
    })
  );
};

export const getRecommendationSessionId = () => {
  if (!hasBrowserStorage()) return '';

  const existingSessionId = String(window.localStorage.getItem(BEHAVIOR_SESSION_KEY) || '').trim();
  if (existingSessionId) return existingSessionId;

  const nextSessionId = `session_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  window.localStorage.setItem(BEHAVIOR_SESSION_KEY, nextSessionId);
  return nextSessionId;
};

const reserveProductViewEvent = (sessionId, productId) => {
  if (!hasBrowserStorage()) {
    return {
      duplicate: false,
      viewEventKey: `${sessionId}:${productId}:${Date.now()}`,
    };
  }

  const now = Date.now();
  const dedupeMap = safeParseJson(window.localStorage.getItem(BEHAVIOR_VIEW_DEDUPE_KEY), {});
  const key = `${sessionId}:${productId}`;
  const lastRecordedAt = Number(dedupeMap[key] || 0);

  if (lastRecordedAt && now - lastRecordedAt < PRODUCT_VIEW_DEDUPE_MS) {
    return {
      duplicate: true,
      viewEventKey: `${key}:${lastRecordedAt}`,
    };
  }

  const nextDedupeMap = Object.entries(dedupeMap).reduce((accumulator, [itemKey, value]) => {
    const recordedAt = Number(value || 0);
    if (recordedAt && now - recordedAt < 60 * 60 * 1000) {
      accumulator[itemKey] = recordedAt;
    }
    return accumulator;
  }, {});

  nextDedupeMap[key] = now;
  window.localStorage.setItem(BEHAVIOR_VIEW_DEDUPE_KEY, JSON.stringify(nextDedupeMap));

  return {
    duplicate: false,
    viewEventKey: `${key}:${now}`,
  };
};

export const trackProductView = (product) => {
  const normalizedProduct = normalizeBehaviorProduct(product);
  if (!normalizedProduct) return;

  const sessionId = getRecommendationSessionId();
  const viewEvent = reserveProductViewEvent(sessionId, normalizedProduct.id);

  if (viewEvent.duplicate) {
    return;
  }

  const store = readBehaviorStore();
  const viewedAt = new Date().toISOString();
  const previousView = store.recentViews.find((item) => item.id === normalizedProduct.id);
  const nextView = {
    ...normalizedProduct,
    viewedAt,
    viewCount: Number(previousView?.viewCount || 0) + 1,
  };

  writeBehaviorStore({
    ...store,
    recentViews: [nextView, ...store.recentViews.filter((item) => item.id !== normalizedProduct.id)].slice(0, MAX_RECENT_PRODUCTS),
  });

  recordProductView(normalizedProduct.id, {
    product: normalizedProduct,
    sessionId,
    viewEventKey: viewEvent.viewEventKey,
  }).catch(() => {});
};

export const buildRecommendationBehaviorContext = ({ user = null } = {}) => {
  const store = readBehaviorStore();
  const recentViews = store.recentViews.slice(0, 12);
  const hasSignals = recentViews.length > 0;

  const context = {
    hasSignals,
    sessionId: getRecommendationSessionId(),
    userId: user?.id || null,
    recentViews,
  };

  return {
    ...context,
    signature: JSON.stringify({
      userId: context.userId,
      views: recentViews.map((item) => `${item.id}:${item.viewCount}:${item.viewedAt}`).slice(0, 8),
    }),
  };
};
