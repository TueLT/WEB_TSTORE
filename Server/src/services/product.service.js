const { Product, UserProductBehavior } = require('../models');
const { stripMongoFields } = require('../utils/mongo');
const { createHttpError } = require('../utils/httpError');
const { getStatusFromStock } = require('../utils/stock');

const buildProductListItem = ({
  id,
  name,
  brand,
  series: productSeries,
  category: productCategory,
  accSlug,
  icon,
  imageUrl,
  priceBase,
  features,
  storages,
  colors,
  stock,
  sku,
  releaseDate,
  boxContents,
  disclaimer,
}) => ({
  id,
  name,
  brand,
  series: productSeries,
  category: productCategory,
  accSlug,
  icon,
  imageUrl,
  price: priceBase,
  priceBase,
  features: Array.isArray(features) ? features : [],
  storages: Array.isArray(storages) ? storages : [],
  colors: Array.isArray(colors) ? colors : [],
  stock,
  status: getStatusFromStock(Number(stock || 0)),
  sku,
  releaseDate,
  boxContents: Array.isArray(boxContents) ? boxContents : [],
  disclaimer,
});

const normalizeProductSnapshot = (product = {}) => ({
  productName: String(product.name || product.productName || '').trim(),
  brand: String(product.brand || '').trim(),
  series: String(product.series || '').trim(),
  category: String(product.category || product.accSlug || '').trim(),
  price: Number(product.priceBase || product.price || 0),
});

const getProducts = async ({ category, series } = {}) => {
  let result = stripMongoFields(await Product.find({}).lean());

  if (category) {
    result = result.filter(
      (productItem) => String(productItem.category || '').toLowerCase() === String(category).toLowerCase()
    );
  }

  if (series) {
    result = result.filter(
      (productItem) => productItem.series && productItem.series.toLowerCase() === String(series).toLowerCase()
    );
  }

  return result.map(buildProductListItem);
};

const getProductSeries = async () => {
  const series = await Product.distinct('series');
  return series.filter(Boolean);
};

const getProductById = async (id = '') => {
  const product = stripMongoFields(await Product.findOne({ id }).lean());

  if (!product) {
    throw createHttpError(404, 'Khong tim thay san pham!');
  }

  return {
    ...product,
    status: getStatusFromStock(Number(product.stock || 0)),
  };
};

const createProduct = async (payload = {}) => {
  const { id, name, brand, category, priceBase, storages, colors, stock } = payload;
  if (!id || !name || !category || priceBase == null || !storages || !colors || stock == null) {
    throw createHttpError(400, 'Thieu truong bat buoc!', {
      required: ['id', 'name', 'category', 'priceBase', 'storages', 'colors', 'stock'],
    });
  }

  const existingProduct = await Product.exists({ id });
  if (existingProduct) {
    throw createHttpError(409, `San pham voi id="${id}" da ton tai!`);
  }

  const newProduct = {
    id,
    name,
    brand: payload.brand || brand || '',
    series: payload.series || '',
    category,
    icon: payload.icon || '',
    imageUrl: payload.imageUrl || '',
    priceBase,
    features: payload.features || [],
    storages,
    colors,
    stock,
    status: getStatusFromStock(Number(stock || 0)),
    sku: payload.sku || '',
    releaseDate: payload.releaseDate || '',
    boxContents: payload.boxContents || [],
    disclaimer: payload.disclaimer || '',
  };

  const createdProduct = stripMongoFields(await Product.create(newProduct));

  return {
    message: 'Them san pham thanh cong!',
    product: createdProduct,
  };
};

const updateProduct = async (id = '', payload = {}) => {
  const updatePayload = { ...payload };
  delete updatePayload._id;

  if (payload.stock != null) {
    updatePayload.status = getStatusFromStock(Number(payload.stock || 0));
  }

  const updatedProduct = stripMongoFields(
    await Product.findOneAndUpdate({ id }, { $set: updatePayload }, { new: true }).lean()
  );

  if (!updatedProduct) {
    throw createHttpError(404, 'Khong tim thay san pham!');
  }

  return {
    message: 'Cap nhat thanh cong!',
    product: updatedProduct,
  };
};

const deleteProduct = async (id = '') => {
  const deletedProduct = stripMongoFields(await Product.findOneAndDelete({ id }).lean());

  if (!deletedProduct) {
    throw createHttpError(404, 'Khong tim thay san pham!');
  }

  return {
    message: 'Xoa thanh cong!',
    product: deletedProduct,
  };
};

const updateProductStock = async (id = '', payload = {}) => {
  const { stock } = payload;
  if (stock == null || typeof stock !== 'number' || stock < 0) {
    throw createHttpError(400, 'Gia tri stock khong hop le!');
  }

  const updatedProduct = stripMongoFields(
    await Product.findOneAndUpdate(
      { id },
      { $set: { stock, status: getStatusFromStock(stock) } },
      { new: true }
    ).lean()
  );

  if (!updatedProduct) {
    throw createHttpError(404, 'Khong tim thay san pham!');
  }

  return {
    message: 'Cap nhat ton kho thanh cong!',
    id: updatedProduct.id,
    stock: updatedProduct.stock,
    status: updatedProduct.status,
  };
};

const recordProductView = async (id = '', payload = {}, authenticatedUser = null) => {
  const normalizedId = String(id || '').trim();
  const sessionId = String(payload?.sessionId || '').trim();

  if (!normalizedId) {
    throw createHttpError(400, 'Product id khong hop le.');
  }

  if (!authenticatedUser?.id && !sessionId) {
    throw createHttpError(400, 'Thieu sessionId de ghi nhan hanh vi an danh.');
  }

  const dbProduct = stripMongoFields(await Product.findOne({ id: normalizedId }).lean());
  const productSnapshot = normalizeProductSnapshot(dbProduct || payload?.product || {});
  const viewedAt = new Date().toISOString();
  const viewEventKey = String(payload?.viewEventKey || '').trim();
  const identityKey = authenticatedUser?.id ? `user:${authenticatedUser.id}` : `session:${sessionId}`;
  const behaviorId = `${identityKey}::${normalizedId}`;
  const existingBehavior = viewEventKey
    ? stripMongoFields(await UserProductBehavior.findOne({ id: behaviorId }).lean())
    : null;

  if (viewEventKey && existingBehavior?.lastViewEventKey === viewEventKey) {
    return {
      duplicate: true,
      productId: existingBehavior.productId,
      sessionId: existingBehavior.sessionId,
      userId: existingBehavior.userId,
      viewCount: Number(existingBehavior.viewCount || 0),
      lastViewedAt: existingBehavior.lastViewedAt,
    };
  }

  const behavior = stripMongoFields(
    await UserProductBehavior.findOneAndUpdate(
      { id: behaviorId },
      {
        $inc: { viewCount: 1 },
        $set: {
          ...productSnapshot,
          lastViewEventKey: viewEventKey,
          lastViewedAt: viewedAt,
          updatedAt: viewedAt,
        },
        $setOnInsert: {
          id: behaviorId,
          identityKey,
          userId: authenticatedUser?.id || null,
          sessionId,
          productId: normalizedId,
          firstViewedAt: viewedAt,
          createdAt: viewedAt,
        },
      },
      { new: true, upsert: true }
    ).lean()
  );

  return {
    productId: behavior.productId,
    sessionId: behavior.sessionId,
    userId: behavior.userId,
    viewCount: Number(behavior.viewCount || 0),
    lastViewedAt: behavior.lastViewedAt,
  };
};

module.exports = {
  createProduct,
  deleteProduct,
  getProductById,
  getProductSeries,
  getProducts,
  recordProductView,
  updateProduct,
  updateProductStock,
};
