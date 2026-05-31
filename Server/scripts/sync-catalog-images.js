const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const { loadEnvFile } = require('../src/config/env');

loadEnvFile(path.join(__dirname, '..', '.env'));

const { connectMongoDB, disconnectMongoDB } = require('../src/config/mongodb');
const { Product } = require('../src/models');

const repoRootPath = path.join(__dirname, '..', '..');
const productsFilePath = path.join(__dirname, '..', 'database', 'products.json');
const catalogFilePath = path.join(repoRootPath, 'ten-thu-muc-cua-ban', 'src', 'data', 'PhoneBrandCatalog.js');
const publicCatalogPath = path.join(repoRootPath, 'ten-thu-muc-cua-ban', 'public', 'images', 'catalog');
const productIdAliases = {
  's25-ultra': 'samsung-galaxy-s25-ultra',
  's25-plus': 'samsung-galaxy-s25-plus',
  s25: 'samsung-galaxy-s25',
  a56: 'samsung-galaxy-a56',
  a36: 'samsung-galaxy-a36',
};

const normalizeText = (value = '') =>
  String(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

const toPublicCatalogPath = (imageUrl = '') => {
  const value = String(imageUrl || '').trim();
  if (!value) return '';

  if (value.startsWith('/images/catalog/')) {
    return value;
  }

  if (value.startsWith('images/catalog/')) {
    return `/${value}`;
  }

  if (/^https?:\/\//i.test(value)) {
    try {
      const url = new URL(value);
      const fileName = decodeURIComponent(path.basename(url.pathname));
      if (fileName && fs.existsSync(path.join(publicCatalogPath, fileName))) {
        return `/images/catalog/${fileName}`;
      }
    } catch {
      return '';
    }
  }

  return '';
};

const getLocalImages = (images = []) =>
  (Array.isArray(images) ? images : [])
    .map(toPublicCatalogPath)
    .filter(Boolean);

const buildCatalogLookup = async () => {
  const catalogModule = await import(pathToFileURL(catalogFilePath).href);
  const catalogProducts = Array.isArray(catalogModule.GENERATED_BRAND_PHONES)
    ? catalogModule.GENERATED_BRAND_PHONES
    : [];

  return catalogProducts.reduce(
    (lookup, catalogProduct) => {
      const localImageUrl = toPublicCatalogPath(catalogProduct.imageUrl);
      const localColors = Array.isArray(catalogProduct.colors)
        ? catalogProduct.colors.map((color) => ({
            ...color,
            images: getLocalImages(color.images),
          }))
        : [];

      if (!localImageUrl && !localColors.some((color) => color.images.length > 0)) {
        return lookup;
      }

      const normalizedCatalogProduct = {
        id: catalogProduct.id,
        name: catalogProduct.name,
        imageUrl: localImageUrl,
        colors: localColors,
      };

      lookup.byId.set(catalogProduct.id, normalizedCatalogProduct);
      lookup.byName.set(normalizeText(catalogProduct.name), normalizedCatalogProduct);
      return lookup;
    },
    {
      byId: new Map(),
      byName: new Map(),
    }
  );
};

const getCatalogMatch = (product, lookup) => {
  const aliasId = productIdAliases[product.id];
  return (
    (aliasId ? lookup.byId.get(aliasId) : null) ||
    lookup.byId.get(product.id) ||
    lookup.byName.get(normalizeText(product.name))
  );
};

const syncProductImages = (product, catalogProduct) => {
  const nextProduct = { ...product };
  let didChange = false;

  if (catalogProduct.imageUrl && nextProduct.imageUrl !== catalogProduct.imageUrl) {
    nextProduct.imageUrl = catalogProduct.imageUrl;
    didChange = true;
  }

  if (Array.isArray(nextProduct.colors) && Array.isArray(catalogProduct.colors)) {
    nextProduct.colors = nextProduct.colors.map((color, index) => {
      const matchingColor =
        catalogProduct.colors.find((catalogColor) => catalogColor.id === color.id) ||
        catalogProduct.colors.find((catalogColor) => normalizeText(catalogColor.name) === normalizeText(color.name)) ||
        catalogProduct.colors[index];

      if (!matchingColor?.images?.length) {
        return color;
      }

      const currentImages = JSON.stringify(color.images || []);
      const nextImages = JSON.stringify(matchingColor.images);
      if (currentImages === nextImages) {
        return color;
      }

      didChange = true;
      return {
        ...color,
        images: matchingColor.images,
      };
    });
  }

  return didChange ? nextProduct : product;
};

const syncLocalProductsFile = async () => {
  const lookup = await buildCatalogLookup();
  const products = JSON.parse(fs.readFileSync(productsFilePath, 'utf8'));
  const changedProducts = [];

  const nextProducts = products.map((product) => {
    const catalogProduct = getCatalogMatch(product, lookup);
    if (!catalogProduct) {
      return product;
    }

    const nextProduct = syncProductImages(product, catalogProduct);
    if (nextProduct !== product) {
      changedProducts.push({
        id: product.id,
        name: product.name,
        imageUrl: nextProduct.imageUrl,
      });
    }

    return nextProduct;
  });

  fs.writeFileSync(productsFilePath, `${JSON.stringify(nextProducts, null, 2)}\n`, 'utf8');
  return changedProducts;
};

const hasLocalCatalogImage = (product) =>
  String(product.imageUrl || '').startsWith('/images/catalog/') ||
  (Array.isArray(product.colors) &&
    product.colors.some((color) =>
      (Array.isArray(color.images) ? color.images : []).some((imageUrl) =>
        String(imageUrl || '').startsWith('/images/catalog/')
      )
    ));

const syncMongoProducts = async () => {
  const products = JSON.parse(fs.readFileSync(productsFilePath, 'utf8'));
  const operations = products
    .filter(hasLocalCatalogImage)
    .map((product) => ({
      updateOne: {
        filter: { id: product.id },
        update: {
          $set: {
            imageUrl: product.imageUrl,
            colors: product.colors || [],
          },
        },
      },
    }));

  if (operations.length > 0) {
    await Product.bulkWrite(operations);
  }

  return operations.length;
};

const run = async () => {
  const changedProducts = await syncLocalProductsFile();
  let mongoSyncedCount = 0;

  if (process.argv.includes('--mongo')) {
    await connectMongoDB();
    mongoSyncedCount = await syncMongoProducts();
  }

  console.log(
    JSON.stringify(
      {
        changedCount: changedProducts.length,
        mongoSyncedCount,
        changedProducts,
      },
      null,
      2
    )
  );
};

run()
  .catch((error) => {
    console.error('[SYNC] Failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectMongoDB();
  });
