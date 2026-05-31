const fs = require('fs');
const path = require('path');

const defaultProductsDB = require('../data/defaultProducts');
const { Order, Product, ProductPage, Review, User } = require('../models');
const { hashPassword } = require('../utils/security');

const databaseDirPath = path.join(__dirname, '..', '..', 'database');

const defaultUsersDB = [
  {
    id: 'u_demo_001',
    fullName: 'Demo Samsung User',
    phone: '0988888888',
    email: 'demo@samsung.vn',
    passwordHash: hashPassword('123456'),
    role: 'user',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'u_admin_001',
    fullName: 'Quan tri vien',
    phone: '0900000000',
    email: 'admin@samsung.vn',
    passwordHash: hashPassword('admin123'),
    role: 'admin',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'u_admin_002',
    fullName: 'Admin TSTORE 2',
    phone: '0900000002',
    email: 'admin2@tstore.vn',
    passwordHash: hashPassword('123456'),
    role: 'admin',
    createdAt: new Date().toISOString(),
  },
];

const readJsonFile = (fileName, fallbackData) => {
  const filePath = path.join(databaseDirPath, fileName);

  try {
    if (!fs.existsSync(filePath)) {
      return fallbackData;
    }

    const raw = fs.readFileSync(filePath, 'utf8');
    if (!raw.trim()) {
      return fallbackData;
    }

    return JSON.parse(raw);
  } catch (error) {
    console.error(`[DB] Khong the doc file ${fileName}:`, error);
    return fallbackData;
  }
};

const normalizeReviews = (reviewsByProductId = {}) =>
  Object.entries(reviewsByProductId || {}).flatMap(([productId, reviewList]) =>
    (Array.isArray(reviewList) ? reviewList : []).map((reviewItem) => ({
      ...reviewItem,
      productId: reviewItem.productId || productId,
    }))
  );

const normalizeProductPages = () => {
  const pageMap = readJsonFile('galaxy-z-product-pages.json', {});
  const featureSpecMap = readJsonFile('galaxy-z-feature-specs.json', {});

  return Object.values(pageMap || {}).map((page) => {
    const extra = featureSpecMap?.[page.id] || {};

    return {
      ...page,
      featureContent: extra.featureContent || page.featureContent || {},
      featureMedia: extra.featureMedia || page.featureMedia || {},
      technicalSpecs: extra.technicalSpecs || page.technicalSpecs || {},
    };
  });
};

const replaceCollection = async (Model, documents) => {
  await Model.deleteMany({});

  if (documents.length > 0) {
    await Model.insertMany(documents, { ordered: false });
  }
};

const seedMongoDatabase = async ({ force = false } = {}) => {
  const products = readJsonFile('products.json', defaultProductsDB);
  const users = readJsonFile('users.json', defaultUsersDB);
  const orders = readJsonFile('orders.json', []);
  const reviews = normalizeReviews(readJsonFile('product-reviews.json', {}));
  const productPages = normalizeProductPages();

  if (force) {
    await replaceCollection(Product, Array.isArray(products) ? products : defaultProductsDB);
    await replaceCollection(User, Array.isArray(users) ? users : defaultUsersDB);
    await replaceCollection(Order, Array.isArray(orders) ? orders : []);
    await replaceCollection(Review, reviews);
    await replaceCollection(ProductPage, productPages);
    return;
  }

  const productCount = await Product.countDocuments();
  if (productCount === 0) {
    await Product.insertMany(Array.isArray(products) ? products : defaultProductsDB, { ordered: false });
  }

  const userCount = await User.countDocuments();
  if (userCount === 0) {
    await User.insertMany(Array.isArray(users) ? users : defaultUsersDB, { ordered: false });
  }

  const hasAdminAccount = await User.exists({ role: 'admin' });
  if (!hasAdminAccount) {
    await User.create(defaultUsersDB.find((userItem) => userItem.role === 'admin'));
  }

  const orderCount = await Order.countDocuments();
  if (orderCount === 0 && Array.isArray(orders) && orders.length > 0) {
    await Order.insertMany(orders, { ordered: false });
  }

  const reviewCount = await Review.countDocuments();
  if (reviewCount === 0 && reviews.length > 0) {
    await Review.insertMany(reviews, { ordered: false });
  }

  const productPageCount = await ProductPage.countDocuments();
  if (productPageCount === 0 && productPages.length > 0) {
    await ProductPage.insertMany(productPages, { ordered: false });
  }
};

module.exports = {
  seedMongoDatabase,
};
