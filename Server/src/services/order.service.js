const { Order, Product } = require('../models');
const {
  ORDER_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_LABELS,
} = require('../constants/order.constants');
const { createHttpError } = require('../utils/httpError');
const { stripMongoFields } = require('../utils/mongo');
const { randomHex } = require('../utils/security');
const { getStatusFromStock } = require('../utils/stock');

const normalizePositiveMoney = (value, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? Math.round(parsed) : fallback;
};

const normalizeOrderQuantity = (value) => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return 0;
  return Math.round(parsed);
};

const createOrderCode = async () => {
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const code = `PS${Date.now().toString().slice(-8)}${randomHex(2).toUpperCase()}`;
    const exists = await Order.exists({ code });

    if (!exists) {
      return code;
    }
  }

  return `PS${Date.now()}${randomHex(3).toUpperCase()}`;
};

const normalizeOrderItem = (item = {}) => {
  const productId = String(item.productId || item.id || '').trim();
  const qty = normalizeOrderQuantity(item.qty);
  const price = normalizePositiveMoney(item.price, 0);

  return {
    cartItemId: String(item.cartItemId || `${productId || 'item'}::${item.storageId || 'standard'}::${item.colorId || 'default'}`).trim(),
    productId,
    name: String(item.name || 'San pham').trim(),
    brand: String(item.brand || '').trim(),
    imageUrl: String(item.imageUrl || '').trim(),
    detailPath: String(item.detailPath || '').trim(),
    storageId: String(item.storageId || 'standard').trim(),
    storageLabel: String(item.storageLabel || 'Phien ban tieu chuan').trim(),
    colorId: String(item.colorId || 'default').trim(),
    colorName: String(item.colorName || 'Mau mac dinh').trim(),
    sku: String(item.sku || '').trim(),
    price,
    qty,
    lineTotal: price * qty,
  };
};

const buildOrderPublicPayload = (order = {}) => ({
  id: order.id,
  code: order.code,
  amount: order.amount,
  paymentMethod: order.paymentMethod,
  paymentMethodLabel: PAYMENT_METHOD_LABELS[order.paymentMethod] || order.paymentMethod,
  paymentStatus: order.paymentStatus,
  paymentStatusLabel: PAYMENT_STATUS_LABELS[order.paymentStatus] || order.paymentStatus,
  orderStatus: order.orderStatus,
  orderStatusLabel: ORDER_STATUS_LABELS[order.orderStatus] || order.orderStatus,
  source: order.source,
  customer: order.customer,
  items: order.items,
  totals: order.totals,
  createdAt: order.createdAt,
  updatedAt: order.updatedAt,
});

const buildOrderAdminPayload = (order = {}) => ({
  ...buildOrderPublicPayload(order),
  userId: order.userId || null,
});

const getOrdersSortedNewest = async () =>
  stripMongoFields(await Order.find({}).sort({ createdAt: -1 }).lean());

const getProductsByIds = async (productIds = []) => {
  if (!productIds.length) {
    return [];
  }

  return stripMongoFields(await Product.find({ id: { $in: productIds } }).lean());
};

const rollbackStockUpdates = async (updates = []) => {
  for (const updateItem of updates) {
    const restoredProduct = stripMongoFields(
      await Product.findOneAndUpdate(
        { id: updateItem.productId },
        { $inc: { stock: updateItem.qty } },
        { new: true }
      ).lean()
    );

    if (restoredProduct) {
      await Product.updateOne(
        { id: updateItem.productId },
        { $set: { status: getStatusFromStock(Number(restoredProduct.stock || 0)) } }
      );
    }
  }
};

const applyStockUpdates = async (quantityByProductId = {}, productMap = new Map()) => {
  const appliedUpdates = [];

  for (const [productId, totalQty] of Object.entries(quantityByProductId)) {
    const product = productMap.get(productId);

    if (!product) {
      continue;
    }

    const updatedProduct = stripMongoFields(
      await Product.findOneAndUpdate(
        { id: productId, stock: { $gte: totalQty } },
        { $inc: { stock: -totalQty } },
        { new: true }
      ).lean()
    );

    if (!updatedProduct) {
      await rollbackStockUpdates(appliedUpdates);
      throw createHttpError(409, `San pham "${product.name}" chi con ${Number(product.stock || 0)} san pham trong kho.`);
    }

    await Product.updateOne(
      { id: productId },
      { $set: { status: getStatusFromStock(Number(updatedProduct.stock || 0)) } }
    );

    appliedUpdates.push({ productId, qty: totalQty });
  }

  return appliedUpdates;
};

const createOrder = async (payload = {}, authenticatedUser = null) => {
  const {
    customer = {},
    items = [],
    paymentMethod = 'cod',
    source = null,
  } = payload || {};

  const normalizedPaymentMethod = String(paymentMethod || '').trim();
  if (!['cod', 'bank', 'ewallet'].includes(normalizedPaymentMethod)) {
    throw createHttpError(400, 'Phuong thuc thanh toan khong hop le.');
  }

  const normalizedCustomer = {
    fullName: String(customer.fullName || '').trim(),
    phone: String(customer.phone || '').trim(),
    address: String(customer.address || '').trim(),
    note: String(customer.note || '').trim(),
  };

  if (!normalizedCustomer.fullName || !normalizedCustomer.phone || !normalizedCustomer.address) {
    throw createHttpError(400, 'Vui long nhap day du ho ten, so dien thoai va dia chi nhan hang.');
  }

  if (!/^0\d{8,10}$/.test(normalizedCustomer.phone)) {
    throw createHttpError(400, 'So dien thoai nhan hang khong hop le.');
  }

  if (!Array.isArray(items) || items.length === 0) {
    throw createHttpError(400, 'Don hang can co it nhat mot san pham.');
  }

  const normalizedItems = items
    .map(normalizeOrderItem)
    .filter((item) => item.name && item.price > 0);

  if (!normalizedItems.length) {
    throw createHttpError(400, 'Danh sach san pham trong don hang khong hop le.');
  }

  const invalidQuantityItem = normalizedItems.find((item) => !Number.isInteger(item.qty) || item.qty <= 0);
  if (invalidQuantityItem) {
    throw createHttpError(400, `So luong san pham "${invalidQuantityItem.name}" khong hop le.`);
  }

  const itemWithoutProductId = normalizedItems.find((item) => !item.productId);
  if (itemWithoutProductId) {
    throw createHttpError(400, `San pham "${itemWithoutProductId.name}" khong co ma san pham hop le.`);
  }

  const quantityByProductId = normalizedItems.reduce((accumulator, orderItem) => {
    accumulator[orderItem.productId] = (accumulator[orderItem.productId] || 0) + orderItem.qty;
    return accumulator;
  }, {});

  const productIds = Object.keys(quantityByProductId);
  const products = await getProductsByIds(productIds);
  const productMap = new Map(products.map((product) => [product.id, product]));

  for (const [productId, totalQty] of Object.entries(quantityByProductId)) {
    const product = productMap.get(productId);
    if (!product) {
      throw createHttpError(404, `Khong tim thay san pham "${productId}" trong he thong.`);
    }

    const currentStock = Number(product.stock || 0);
    if (currentStock < totalQty) {
      throw createHttpError(409, `San pham "${product.name}" chi con ${currentStock} san pham trong kho.`);
    }
  }

  const subtotal = normalizedItems.reduce((sum, item) => sum + item.lineTotal, 0);
  const shippingFee = subtotal > 5000000 ? 0 : 39000;
  const memberSaving = Math.round(subtotal * 0.04);
  const finalAmount = Math.max(0, subtotal + shippingFee - memberSaving);
  const now = new Date().toISOString();
  const orderCode = await createOrderCode();

  const orderStatusByPaymentMethod = {
    cod: 'shipping',
    bank: 'awaiting_payment',
    ewallet: 'confirmed',
  };

  const paymentStatusByMethod = {
    cod: 'unpaid',
    bank: 'pending',
    ewallet: 'pending',
  };

  const newOrder = {
    id: `ord_${Date.now()}_${randomHex(4)}`,
    code: orderCode,
    userId: authenticatedUser?.id || null,
    source: source === 'buy-now' ? 'buy-now' : source === 'cart' ? 'cart' : null,
    customer: normalizedCustomer,
    paymentMethod: normalizedPaymentMethod,
    paymentStatus: paymentStatusByMethod[normalizedPaymentMethod],
    orderStatus: orderStatusByPaymentMethod[normalizedPaymentMethod],
    amount: finalAmount,
    totals: {
      subtotal,
      shippingFee,
      memberSaving,
      finalAmount,
    },
    items: normalizedItems,
    createdAt: now,
    updatedAt: now,
  };

  const appliedStockUpdates = await applyStockUpdates(quantityByProductId, productMap);

  try {
    const createdOrder = stripMongoFields(await Order.create(newOrder));

    return {
      message: 'Da tao don hang thanh cong.',
      order: buildOrderPublicPayload(createdOrder),
    };
  } catch (error) {
    await rollbackStockUpdates(appliedStockUpdates);
    throw error;
  }
};

const getOrderByCode = async (code = '') => {
  const normalizedCode = String(code || '').trim();
  const order = stripMongoFields(
    await Order.findOne({
      $or: [{ code: normalizedCode }, { id: normalizedCode }],
    }).lean()
  );

  if (!order) {
    throw createHttpError(404, 'Khong tim thay don hang.');
  }

  return buildOrderPublicPayload(order);
};

module.exports = {
  buildOrderAdminPayload,
  buildOrderPublicPayload,
  createOrder,
  getOrderByCode,
  getOrdersSortedNewest,
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
};
