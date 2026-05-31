const { Order, Product, User } = require('../models');
const { getAllReviewsForAdmin, deleteReviewForAdmin } = require('./review.service');
const {
  answerQuestionForAdmin,
  deleteQuestionForAdmin,
  getAllQuestionsForAdmin,
} = require('./question.service');
const {
  buildOrderAdminPayload,
  getOrdersSortedNewest,
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
} = require('./order.service');
const { createHttpError } = require('../utils/httpError');
const { stripMongoFields } = require('../utils/mongo');
const { normalizeSlugValue } = require('../utils/common');
const { getStatusFromStock } = require('../utils/stock');

const normalizeVietnameseText = (value = '') =>
  String(value)
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\u0111/g, 'd');

const normalizeProductCategory = (value = '') => {
  const normalizedCategory = normalizeVietnameseText(value);

  if (normalizedCategory.includes('dien thoai')) return 'Dien thoai';
  if (normalizedCategory.includes('phu kien')) return 'Phu kien';
  if (normalizedCategory.includes('may tinh bang')) return 'May tinh bang';
  if (normalizedCategory.includes('laptop')) return 'Laptop';

  return String(value || 'Dien thoai').trim();
};

const normalizeTextArray = (items = []) =>
  (Array.isArray(items) ? items : [])
    .map((item) => String(item || '').trim())
    .filter(Boolean);

const normalizeProductStorages = (storages = [], fallbackPrice = 0) =>
  (Array.isArray(storages) ? storages : [])
    .map((storageItem, index) => {
      const label = String(storageItem?.label || `Phien ban ${index + 1}`).trim();
      const price = Number(storageItem?.price || fallbackPrice);
      const id = normalizeSlugValue(storageItem?.id || label) || `option-${index + 1}`;

      return {
        id,
        label,
        price: Number.isFinite(price) && price > 0 ? Math.round(price) : Math.round(Number(fallbackPrice || 0)),
      };
    })
    .filter((storageItem) => storageItem.label && storageItem.price > 0);

const normalizeProductColors = (colors = [], fallbackImageUrl = '') =>
  (Array.isArray(colors) ? colors : [])
    .map((colorItem, index) => {
      const name = String(colorItem?.name || `Mau ${index + 1}`).trim();
      const id = normalizeSlugValue(colorItem?.id || name) || `color-${index + 1}`;
      const rawImages = Array.isArray(colorItem?.images) ? colorItem.images : [];
      const images = rawImages.map((imageUrl) => String(imageUrl || '').trim()).filter(Boolean);

      return {
        id,
        name,
        hex: String(colorItem?.hex || '#242424').trim(),
        images: images.length > 0 ? images : fallbackImageUrl ? [fallbackImageUrl] : [],
      };
    })
    .filter((colorItem) => colorItem.name);

const buildAdminRevenueSeries = (orders = []) => {
  const now = new Date();
  const series = Array.from({ length: 6 }).map((_, offset) => {
    const monthDate = new Date(now.getFullYear(), now.getMonth() - (5 - offset), 1);
    const monthLabel = monthDate.toLocaleDateString('vi-VN', {
      month: 'short',
      year: '2-digit',
    });
    const monthKey = `${monthDate.getFullYear()}-${String(monthDate.getMonth() + 1).padStart(2, '0')}`;

    return {
      month: monthLabel,
      monthKey,
      revenue: 0,
    };
  });

  orders.forEach((orderItem) => {
    if (orderItem.orderStatus === 'cancelled') {
      return;
    }

    const createdAt = new Date(orderItem.createdAt || 0);
    if (Number.isNaN(createdAt.getTime())) {
      return;
    }

    const monthKey = `${createdAt.getFullYear()}-${String(createdAt.getMonth() + 1).padStart(2, '0')}`;
    const bucket = series.find((item) => item.monthKey === monthKey);
    if (bucket) {
      bucket.revenue += Number(orderItem.amount || orderItem.totals?.finalAmount || 0);
    }
  });

  return series.map(({ monthKey, ...item }) => item);
};

const getAdminOverview = async () => {
  const [orders, lowStockCount, outOfStockCount, totalProducts, stockSummary, totalUsers, totalReviews, questions] = await Promise.all([
    getOrdersSortedNewest(),
    Product.countDocuments({ stock: { $gt: 0, $lte: 10 } }),
    Product.countDocuments({ stock: { $lte: 0 } }),
    Product.countDocuments({}),
    Product.aggregate([
      {
        $group: {
          _id: null,
          totalStock: { $sum: { $ifNull: ['$stock', 0] } },
        },
      },
    ]),
    User.countDocuments(),
    getAllReviewsForAdmin().then((reviews) => reviews.length),
    getAllQuestionsForAdmin(),
  ]);

  const revenueSeries = buildAdminRevenueSeries(orders);
  const totalRevenue = revenueSeries.reduce((sum, item) => sum + Number(item.revenue || 0), 0);

  return {
    totals: {
      totalRevenue,
      totalOrders: orders.length,
      lowStockCount,
      outOfStockCount,
      totalProducts,
      totalStock: Number(stockSummary?.[0]?.totalStock || 0),
      totalUsers,
      totalReviews,
      totalQuestions: questions.length,
      unansweredQuestions: questions.filter((questionItem) => questionItem.status !== 'answered').length,
    },
    revenueSeries,
  };
};

const getAdminProducts = async () => {
  const [products, allReviews] = await Promise.all([
    Product.find({}).lean(),
    getAllReviewsForAdmin(),
  ]);

  const reviewCountMap = allReviews.reduce((accumulator, reviewItem) => {
    const productId = reviewItem.productId || '';
    if (!productId) return accumulator;

    accumulator[productId] = (accumulator[productId] || 0) + 1;
    return accumulator;
  }, {});

  return stripMongoFields(products).map((productItem) => ({
    id: productItem.id,
    name: productItem.name,
    brand: productItem.brand || '',
    series: productItem.series || '',
    category: productItem.category || 'Dien thoai',
    imageUrl: productItem.imageUrl || '',
    priceBase: Number(productItem.priceBase || 0),
    features: Array.isArray(productItem.features) ? productItem.features : [],
    storages: Array.isArray(productItem.storages) ? productItem.storages : [],
    colors: Array.isArray(productItem.colors) ? productItem.colors : [],
    stock: Number(productItem.stock || 0),
    status: getStatusFromStock(Number(productItem.stock || 0)),
    sku: productItem.sku || '',
    reviewCount: reviewCountMap[productItem.id] || 0,
    releaseDate: productItem.releaseDate || '',
    boxContents: Array.isArray(productItem.boxContents) ? productItem.boxContents : [],
    disclaimer: productItem.disclaimer || '',
  }));
};

const getAdminOrders = async () => {
  const orders = await getOrdersSortedNewest();
  return orders.map(buildOrderAdminPayload);
};

const getAdminUsers = async () => {
  const users = stripMongoFields(await User.find({}).sort({ createdAt: -1 }).lean());

  return users.map((userItem) => ({
    id: userItem.id,
    fullName: userItem.fullName || '',
    email: userItem.email || '',
    phone: userItem.phone || '',
    role: userItem.role || 'user',
    createdAt: userItem.createdAt || '',
  }));
};

const updateAdminOrderStatus = async (orderId = '', payload = {}) => {
  const normalizedOrderId = String(orderId || '').trim();
  const currentOrder = stripMongoFields(
    await Order.findOne({
      $or: [{ id: normalizedOrderId }, { code: normalizedOrderId }],
    }).lean()
  );

  if (!currentOrder) {
    throw createHttpError(404, 'Khong tim thay don hang can cap nhat.');
  }

  const nextOrderStatus = payload?.orderStatus;
  const nextPaymentStatus = payload?.paymentStatus;
  const validOrderStatuses = Object.keys(ORDER_STATUS_LABELS);
  const validPaymentStatuses = Object.keys(PAYMENT_STATUS_LABELS);

  if (nextOrderStatus != null && !validOrderStatuses.includes(nextOrderStatus)) {
    throw createHttpError(400, 'Trang thai don hang khong hop le.');
  }

  if (nextPaymentStatus != null && !validPaymentStatuses.includes(nextPaymentStatus)) {
    throw createHttpError(400, 'Trang thai thanh toan khong hop le.');
  }

  const updatePayload = { updatedAt: new Date().toISOString() };
  if (nextOrderStatus != null) {
    updatePayload.orderStatus = nextOrderStatus;
  }

  if (nextPaymentStatus != null) {
    updatePayload.paymentStatus = nextPaymentStatus;
  }

  const updatedOrder = stripMongoFields(
    await Order.findOneAndUpdate(
      { $or: [{ id: normalizedOrderId }, { code: normalizedOrderId }] },
      { $set: updatePayload },
      { new: true }
    ).lean()
  );

  return {
    message: 'Da cap nhat trang thai don hang.',
    order: buildOrderAdminPayload(updatedOrder),
  };
};

const createAdminProduct = async (payload = {}) => {
  const {
    id,
    name,
    brand,
    series,
    category,
    imageUrl,
    priceBase,
    stock,
    features,
    storages,
    colors,
    sku,
    releaseDate,
    boxContents,
    disclaimer,
  } = payload || {};

  const normalizedName = String(name || '').trim();
  const normalizedBrand = String(brand || '').trim().toLowerCase();
  const normalizedSeries = String(series || 'Galaxy S').trim();
  const normalizedCategory = normalizeProductCategory(category || 'Dien thoai');
  const normalizedImageUrl = String(imageUrl || '').trim();
  const normalizedPrice = Number(priceBase);
  const normalizedStock = Number(stock);

  if (!normalizedName) {
    throw createHttpError(400, 'Ten san pham khong duoc de trong.');
  }

  if (!Number.isFinite(normalizedPrice) || normalizedPrice <= 0) {
    throw createHttpError(400, 'Gia san pham khong hop le.');
  }

  if (!Number.isFinite(normalizedStock) || normalizedStock < 0) {
    throw createHttpError(400, 'Ton kho khong hop le.');
  }

  const suggestedId = normalizeSlugValue(id || `${normalizedSeries}-${normalizedName}`);
  if (!suggestedId) {
    throw createHttpError(400, 'Khong the tao ma san pham tu du lieu nhap vao.');
  }

  let finalId = suggestedId;
  if (await Product.exists({ id: finalId })) {
    finalId = `${finalId}-${Date.now().toString().slice(-5)}`;
  }

  const defaultStorageLabel = normalizedPrice >= 20000000 ? '256 GB | 12 GB RAM' : '128 GB | 8 GB RAM';
  const normalizedStorages = normalizeProductStorages(storages, normalizedPrice);
  const normalizedColors = normalizeProductColors(colors, normalizedImageUrl);
  const resolvedStorages =
    normalizedStorages.length > 0
      ? normalizedStorages
      : [{ id: 'default', label: defaultStorageLabel, price: normalizedPrice }];
  const resolvedColors =
    normalizedColors.length > 0
      ? normalizedColors
      : [{ id: 'black', name: 'Den', hex: '#242424', images: normalizedImageUrl ? [normalizedImageUrl] : [] }];
  const resolvedFeatures = normalizeTextArray(features);
  const resolvedBoxContents = normalizeTextArray(boxContents);

  const createdProduct = stripMongoFields(
    await Product.create({
      id: finalId,
      name: normalizedName,
      brand: normalizedBrand,
      series: normalizedSeries,
      category: normalizedCategory,
      icon: '',
      imageUrl: normalizedImageUrl || resolvedColors[0]?.images?.[0] || '',
      priceBase: Math.round(normalizedPrice),
      features: resolvedFeatures.length > 0 ? resolvedFeatures : ['Thiet ke cao cap', 'Hieu nang manh me'],
      storages: resolvedStorages,
      colors: resolvedColors,
      stock: Math.round(normalizedStock),
      status: getStatusFromStock(Math.round(normalizedStock)),
      sku: String(sku || `ADM-${finalId.toUpperCase()}`).trim(),
      releaseDate: String(releaseDate || new Date().toISOString().slice(0, 10)).trim(),
      boxContents: resolvedBoxContents.length > 0 ? resolvedBoxContents : ['Dien thoai thong minh', 'Cap USB-C', 'Que lay sim'],
      disclaimer: String(disclaimer || 'Thong tin co the thay doi theo tung dot hang.').trim(),
    })
  );

  return {
    message: 'Them san pham thanh cong.',
    product: createdProduct,
  };
};

const updateAdminProduct = async (productId = '', payload = {}) => {
  const currentProduct = stripMongoFields(await Product.findOne({ id: productId }).lean());

  if (!currentProduct) {
    throw createHttpError(404, 'Khong tim thay san pham can cap nhat.');
  }

  const incomingPrice = payload?.priceBase;
  const incomingStock = payload?.stock;

  const nextProduct = {
    ...currentProduct,
    ...payload,
  };

  delete nextProduct._id;

  if (incomingPrice != null) {
    const normalizedPrice = Number(incomingPrice);
    if (!Number.isFinite(normalizedPrice) || normalizedPrice <= 0) {
      throw createHttpError(400, 'Gia san pham khong hop le.');
    }
    nextProduct.priceBase = Math.round(normalizedPrice);
  }

  if (incomingStock != null) {
    const normalizedStock = Number(incomingStock);
    if (!Number.isFinite(normalizedStock) || normalizedStock < 0) {
      throw createHttpError(400, 'Ton kho khong hop le.');
    }
    nextProduct.stock = Math.round(normalizedStock);
    nextProduct.status = getStatusFromStock(nextProduct.stock);
  }

  if (payload?.category != null) {
    nextProduct.category = normalizeProductCategory(payload.category);
  }

  if (payload?.features != null) {
    nextProduct.features = normalizeTextArray(payload.features);
  }

  if (payload?.boxContents != null) {
    nextProduct.boxContents = normalizeTextArray(payload.boxContents);
  }

  if (payload?.storages != null) {
    const normalizedStorages = normalizeProductStorages(payload.storages, nextProduct.priceBase);
    if (normalizedStorages.length > 0) {
      nextProduct.storages = normalizedStorages;
    }
  }

  if (payload?.colors != null) {
    const normalizedColors = normalizeProductColors(payload.colors, nextProduct.imageUrl);
    if (normalizedColors.length > 0) {
      nextProduct.colors = normalizedColors;
    }
  }

  if (payload?.sku != null) {
    nextProduct.sku = String(payload.sku || '').trim();
  }

  if (payload?.releaseDate != null) {
    nextProduct.releaseDate = String(payload.releaseDate || '').trim();
  }

  if (payload?.disclaimer != null) {
    nextProduct.disclaimer = String(payload.disclaimer || '').trim();
  }

  const updatedProduct = stripMongoFields(
    await Product.findOneAndUpdate({ id: productId }, { $set: nextProduct }, { new: true }).lean()
  );

  return {
    message: 'Cap nhat san pham thanh cong.',
    product: updatedProduct,
  };
};

const deleteAdminProduct = async (productId = '') => {
  const deletedProduct = stripMongoFields(await Product.findOneAndDelete({ id: productId }).lean());

  if (!deletedProduct) {
    throw createHttpError(404, 'Khong tim thay san pham can xoa.');
  }

  return {
    message: 'Xoa san pham thanh cong.',
    product: deletedProduct,
  };
};

const getAdminReviews = async () => {
  const [products, reviews] = await Promise.all([
    stripMongoFields(await Product.find({}).lean()),
    getAllReviewsForAdmin(),
  ]);

  const productNameMap = products.reduce((accumulator, productItem) => {
    accumulator[productItem.id] = productItem.name;
    return accumulator;
  }, {});

  return reviews.map((reviewItem) => ({
    ...reviewItem,
    productName: productNameMap[reviewItem.productId] || reviewItem.productId,
  }));
};

const getAdminQuestions = async () => {
  const [products, questions] = await Promise.all([
    stripMongoFields(await Product.find({}).lean()),
    getAllQuestionsForAdmin(),
  ]);

  const productNameMap = products.reduce((accumulator, productItem) => {
    accumulator[productItem.id] = productItem.name;
    return accumulator;
  }, {});

  return questions.map((questionItem) => ({
    ...questionItem,
    productName: productNameMap[questionItem.productId] || questionItem.productId,
  }));
};

module.exports = {
  answerQuestionForAdmin,
  createAdminProduct,
  deleteQuestionForAdmin,
  deleteAdminProduct,
  deleteReviewForAdmin,
  getAdminOrders,
  getAdminOverview,
  getAdminProducts,
  getAdminQuestions,
  getAdminReviews,
  getAdminUsers,
  updateAdminOrderStatus,
  updateAdminProduct,
};
