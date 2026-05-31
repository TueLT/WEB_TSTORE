const PRODUCT_RATING_SUMMARY_KEY = 'phone-product-rating-summary';
const FAVORITE_PHONE_KEY = 'phone-product-favorites';

const safeParseJson = (value, fallback) => {
  try {
    return JSON.parse(value) || fallback;
  } catch {
    return fallback;
  }
};

export const readProductRatingSummaries = () => {
  if (typeof window === 'undefined') return {};

  return safeParseJson(window.localStorage.getItem(PRODUCT_RATING_SUMMARY_KEY), {});
};

export const writeProductRatingSummaries = (summaries) => {
  if (typeof window === 'undefined') return;

  window.localStorage.setItem(PRODUCT_RATING_SUMMARY_KEY, JSON.stringify(summaries || {}));
};

export const summarizeProductReviews = (reviews = []) => {
  const reviewList = Array.isArray(reviews) ? reviews : [];
  const count = reviewList.length;

  if (count === 0) {
    return { average: 0, count: 0 };
  }

  const total = reviewList.reduce((sum, reviewItem) => sum + Number(reviewItem.rating || 0), 0);
  const average = Math.round((total / count) * 10) / 10;

  return { average, count };
};

export const getStoredProductRatingSummary = (product, summaries = {}) => {
  const storedSummary = product?.id ? summaries[product.id] : null;

  if (storedSummary) {
    return {
      average: Number(storedSummary.average || 0),
      count: Number(storedSummary.count || 0),
    };
  }

  return {
    average: Number(product?.rating || 0),
    count: Number(product?.reviewCount || 0),
  };
};

export const readFavoritePhoneIds = () => {
  if (typeof window === 'undefined') return [];

  const favoriteIds = safeParseJson(window.localStorage.getItem(FAVORITE_PHONE_KEY), []);
  return Array.isArray(favoriteIds) ? favoriteIds : [];
};

export const writeFavoritePhoneIds = (favoriteIds) => {
  if (typeof window === 'undefined') return;

  window.localStorage.setItem(FAVORITE_PHONE_KEY, JSON.stringify(favoriteIds || []));
};
