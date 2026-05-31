const path = require('path');

const defaultProductsDB = require('../data/defaultProducts');
const { cloneData } = require('../utils/common');
const { hashPassword } = require('../utils/security');
const { ensureDatabaseFile, persistDatabaseFile } = require('./jsonFile.repository');

const databaseDirPath = path.join(__dirname, '..', '..', 'database');
const usersDbFilePath = path.join(databaseDirPath, 'users.json');
const productReviewsDbFilePath = path.join(databaseDirPath, 'product-reviews.json');
const productsDbFilePath = path.join(databaseDirPath, 'products.json');
const ordersDbFilePath = path.join(databaseDirPath, 'orders.json');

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
    fullName: 'Quản trị viên',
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

const loadedUsers = ensureDatabaseFile(usersDbFilePath, defaultUsersDB);
const usersDB = Array.isArray(loadedUsers)
  ? loadedUsers.map((userItem) => ({
      ...userItem,
      role: userItem?.role === 'admin' ? 'admin' : 'user',
    }))
  : cloneData(defaultUsersDB);

let shouldPersistUsers = !Array.isArray(loadedUsers);

const hasAdminAccount = usersDB.some((userItem) => userItem.role === 'admin');
if (!hasAdminAccount) {
  usersDB.push({
    id: 'u_admin_001',
    fullName: 'Quản trị viên',
    phone: '0900000000',
    email: 'admin@samsung.vn',
    passwordHash: hashPassword('admin123'),
    role: 'admin',
    createdAt: new Date().toISOString(),
  });
  shouldPersistUsers = true;
}

const loadedProductReviews = ensureDatabaseFile(productReviewsDbFilePath, {});
const reviewsDB =
  loadedProductReviews && typeof loadedProductReviews === 'object' && !Array.isArray(loadedProductReviews)
    ? loadedProductReviews
    : {};

const loadedProducts = ensureDatabaseFile(productsDbFilePath, defaultProductsDB);
const productsDB = Array.isArray(loadedProducts) ? loadedProducts : cloneData(defaultProductsDB);

const loadedOrders = ensureDatabaseFile(ordersDbFilePath, []);
const ordersDB = Array.isArray(loadedOrders) ? loadedOrders : [];

const persistUsers = () => persistDatabaseFile(usersDbFilePath, usersDB);
const persistReviews = () => persistDatabaseFile(productReviewsDbFilePath, reviewsDB);
const persistProducts = () => persistDatabaseFile(productsDbFilePath, productsDB);
const persistOrders = () => persistDatabaseFile(ordersDbFilePath, ordersDB);

if (shouldPersistUsers) {
  persistUsers();
}

if (loadedProductReviews !== reviewsDB) {
  persistReviews();
}

if (!Array.isArray(loadedProducts)) {
  persistProducts();
}

if (!Array.isArray(loadedOrders)) {
  persistOrders();
}

module.exports = {
  ordersDB,
  productsDB,
  reviewsDB,
  usersDB,
  persistOrders,
  persistProducts,
  persistReviews,
  persistUsers,
};
