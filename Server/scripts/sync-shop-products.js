const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const { loadEnvFile } = require('../src/config/env');

loadEnvFile(path.join(__dirname, '..', '.env'));

const databaseProductsPath = path.join(__dirname, '..', 'database', 'products.json');
const frontendCatalogPath = path.join(
  __dirname,
  '..',
  '..',
  'ten-thu-muc-cua-ban',
  'src',
  'data',
  'PhoneBrandCatalog.js'
);

const normalizeProduct = (product) => ({
  ...product,
  brand: product.brand || '',
  category: product.category || 'Dien thoai',
  icon: product.icon || 'phone',
  imageUrl: product.imageUrl || '',
  priceBase: Number(product.priceBase || 0),
  features: Array.isArray(product.features) ? product.features : [],
  storages: Array.isArray(product.storages) ? product.storages : [],
  colors: Array.isArray(product.colors) ? product.colors : [],
  stock: Number(product.stock || 0),
  status: product.status || 'Dang ban',
  sku: product.sku || '',
  releaseDate: product.releaseDate || '',
  boxContents: Array.isArray(product.boxContents) ? product.boxContents : [],
  disclaimer: product.disclaimer || '',
  source: 'shop-catalog',
});

const loadShopProducts = async () => {
  const catalogUrl = pathToFileURL(frontendCatalogPath).href;
  const catalog = await import(catalogUrl);
  const products = Array.isArray(catalog.GENERATED_BRAND_PHONES)
    ? catalog.GENERATED_BRAND_PHONES
    : [];

  if (products.length === 0) {
    throw new Error('Khong tim thay GENERATED_BRAND_PHONES trong catalog frontend.');
  }

  return products.map(normalizeProduct);
};

const syncLocalProductsFile = async () => {
  const products = await loadShopProducts();
  fs.writeFileSync(databaseProductsPath, `${JSON.stringify(products, null, 2)}\n`, 'utf8');
  console.log(`[SHOP] Da dong bo ${products.length} dien thoai vao ${databaseProductsPath}`);
  return products;
};

const syncMongoProducts = async (products) => {
  const { connectMongoDB, disconnectMongoDB } = require('../src/config/mongodb');
  const { Product } = require('../src/models');

  await connectMongoDB();

  try {
    await Product.deleteMany({});
    await Product.insertMany(products, { ordered: false });
    console.log(`[SHOP] Da thay the collection products tren MongoDB bang ${products.length} dien thoai.`);
  } finally {
    await disconnectMongoDB();
  }
};

const run = async () => {
  const products = await syncLocalProductsFile();

  if (process.argv.includes('--mongo')) {
    await syncMongoProducts(products);
  } else {
    console.log('[SHOP] Chua dong bo MongoDB. Chay: npm run sync:shop-products:mongo sau khi whitelist IP Atlas.');
  }
};

run().catch((error) => {
  console.error('[SHOP] Dong bo san pham that bai:', error);
  process.exitCode = 1;
});
