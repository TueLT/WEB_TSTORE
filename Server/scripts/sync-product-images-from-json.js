const fs = require('fs');
const path = require('path');

const { loadEnvFile } = require('../src/config/env');

loadEnvFile(path.join(__dirname, '..', '.env'));

const repoRootPath = path.join(__dirname, '..', '..');
const productsFilePath = path.join(__dirname, '..', 'database', 'products.json');
const frontendCatalogPath = path.join(repoRootPath, 'ten-thu-muc-cua-ban', 'src', 'data', 'PhoneBrandCatalog.js');

const shouldSyncFrontend = process.argv.includes('--frontend');
const shouldSyncMongo = process.argv.includes('--mongo');
const dryRun = process.argv.includes('--dry-run');

const readProducts = () => {
  const products = JSON.parse(fs.readFileSync(productsFilePath, 'utf8'));

  if (!Array.isArray(products)) {
    throw new Error('products.json phai la mot mang san pham.');
  }

  return products;
};

const escapeRegExp = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const isEscaped = (source, index) => {
  let slashCount = 0;
  for (let cursor = index - 1; cursor >= 0 && source[cursor] === '\\'; cursor -= 1) {
    slashCount += 1;
  }
  return slashCount % 2 === 1;
};

const findMatchingBracket = (source, openIndex) => {
  const pairs = {
    '{': '}',
    '[': ']',
    '(': ')',
  };
  const openChar = source[openIndex];
  const closeChar = pairs[openChar];

  if (!closeChar) {
    throw new Error(`Khong the tim cap ngoac cho ky tu "${openChar}".`);
  }

  let depth = 0;
  let quote = '';
  let lineComment = false;
  let blockComment = false;

  for (let index = openIndex; index < source.length; index += 1) {
    const char = source[index];
    const nextChar = source[index + 1];

    if (lineComment) {
      if (char === '\n') lineComment = false;
      continue;
    }

    if (blockComment) {
      if (char === '*' && nextChar === '/') {
        blockComment = false;
        index += 1;
      }
      continue;
    }

    if (quote) {
      if (char === quote && !isEscaped(source, index)) {
        quote = '';
      }
      continue;
    }

    if (char === '/' && nextChar === '/') {
      lineComment = true;
      index += 1;
      continue;
    }

    if (char === '/' && nextChar === '*') {
      blockComment = true;
      index += 1;
      continue;
    }

    if (char === '\'' || char === '"' || char === '`') {
      quote = char;
      continue;
    }

    if (char === openChar) {
      depth += 1;
      continue;
    }

    if (char === closeChar) {
      depth -= 1;
      if (depth === 0) {
        return index;
      }
    }
  }

  throw new Error(`Khong tim thay ngoac dong cho vi tri ${openIndex}.`);
};

const findTopLevelProperty = (objectSource, propertyName) => {
  const propertyPattern = new RegExp(`\\b${escapeRegExp(propertyName)}\\s*:`, 'g');
  let match;

  while ((match = propertyPattern.exec(objectSource)) !== null) {
    let depth = 0;
    let quote = '';
    let lineComment = false;
    let blockComment = false;

    for (let index = 0; index < match.index; index += 1) {
      const char = objectSource[index];
      const nextChar = objectSource[index + 1];

      if (lineComment) {
        if (char === '\n') lineComment = false;
        continue;
      }

      if (blockComment) {
        if (char === '*' && nextChar === '/') {
          blockComment = false;
          index += 1;
        }
        continue;
      }

      if (quote) {
        if (char === quote && !isEscaped(objectSource, index)) {
          quote = '';
        }
        continue;
      }

      if (char === '/' && nextChar === '/') {
        lineComment = true;
        index += 1;
        continue;
      }

      if (char === '/' && nextChar === '*') {
        blockComment = true;
        index += 1;
        continue;
      }

      if (char === '\'' || char === '"' || char === '`') {
        quote = char;
        continue;
      }

      if (char === '{' || char === '[' || char === '(') depth += 1;
      if (char === '}' || char === ']' || char === ')') depth -= 1;
    }

    if (depth === 1) {
      return {
        keyStart: match.index,
        valueStart: objectSource.indexOf(':', match.index) + 1,
      };
    }
  }

  return null;
};

const findPropertyEnd = (objectSource, valueStart) => {
  let depth = 0;
  let quote = '';
  let lineComment = false;
  let blockComment = false;

  for (let index = valueStart; index < objectSource.length; index += 1) {
    const char = objectSource[index];
    const nextChar = objectSource[index + 1];

    if (lineComment) {
      if (char === '\n') lineComment = false;
      continue;
    }

    if (blockComment) {
      if (char === '*' && nextChar === '/') {
        blockComment = false;
        index += 1;
      }
      continue;
    }

    if (quote) {
      if (char === quote && !isEscaped(objectSource, index)) {
        quote = '';
      }
      continue;
    }

    if (char === '/' && nextChar === '/') {
      lineComment = true;
      index += 1;
      continue;
    }

    if (char === '/' && nextChar === '*') {
      blockComment = true;
      index += 1;
      continue;
    }

    if (char === '\'' || char === '"' || char === '`') {
      quote = char;
      continue;
    }

    if (char === '{' || char === '[' || char === '(') {
      depth += 1;
      continue;
    }

    if (char === '}' || char === ']' || char === ')') {
      if (depth === 0) {
        return index;
      }
      depth -= 1;
      continue;
    }

    if (char === ',' && depth === 0) {
      return index;
    }
  }

  return objectSource.length - 1;
};

const getLineIndent = (source, index) => {
  const lineStart = source.lastIndexOf('\n', index) + 1;
  const match = source.slice(lineStart, index).match(/^\s*/);
  return match ? match[0] : '';
};

const indentBlock = (value, indent) =>
  JSON.stringify(value, null, 2)
    .split('\n')
    .map((line, index) => (index === 0 ? line : `${indent}${line}`))
    .join('\n');

const replaceTopLevelProperty = (objectSource, propertyName, nextValue) => {
  const property = findTopLevelProperty(objectSource, propertyName);
  if (!property) {
    return {
      source: objectSource,
      changed: false,
    };
  }

  const valueStart = property.valueStart;
  const valueContentStart = valueStart + (objectSource.slice(valueStart).match(/^\s*/) || [''])[0].length;
  const valueEnd = findPropertyEnd(objectSource, valueContentStart);
  const indent = getLineIndent(objectSource, property.keyStart);
  const nextSerialized = indentBlock(nextValue, `${indent}  `);
  const currentSerialized = objectSource.slice(valueContentStart, valueEnd).trim();

  if (currentSerialized === nextSerialized) {
    return {
      source: objectSource,
      changed: false,
    };
  }

  return {
    source: `${objectSource.slice(0, valueContentStart)}${nextSerialized}${objectSource.slice(valueEnd)}`,
    changed: true,
  };
};

const syncFrontendCatalog = (products) => {
  let source = fs.readFileSync(frontendCatalogPath, 'utf8');
  const updates = [];

  const replacements = products
    .map((product) => {
      const idPattern = new RegExp(`\\bid\\s*:\\s*['"]${escapeRegExp(product.id)}['"]`);
      const match = idPattern.exec(source);

      if (!match) {
        return null;
      }

      const objectStart = source.lastIndexOf('{', match.index);
      const objectEnd = findMatchingBracket(source, objectStart);
      let productSource = source.slice(objectStart, objectEnd + 1);
      let changed = false;

      const imageUrlUpdate = replaceTopLevelProperty(productSource, 'imageUrl', product.imageUrl || '');
      productSource = imageUrlUpdate.source;
      changed = changed || imageUrlUpdate.changed;

      const colorsUpdate = replaceTopLevelProperty(productSource, 'colors', Array.isArray(product.colors) ? product.colors : []);
      productSource = colorsUpdate.source;
      changed = changed || colorsUpdate.changed;

      if (!changed) {
        return null;
      }

      updates.push(product.id);
      return {
        start: objectStart,
        end: objectEnd + 1,
        value: productSource,
      };
    })
    .filter(Boolean)
    .sort((a, b) => b.start - a.start);

  replacements.forEach((replacement) => {
    source = `${source.slice(0, replacement.start)}${replacement.value}${source.slice(replacement.end)}`;
  });

  if (!dryRun && replacements.length > 0) {
    fs.writeFileSync(frontendCatalogPath, source, 'utf8');
  }

  return {
    matchedCount: products.length - products.filter((product) => !new RegExp(`\\bid\\s*:\\s*['"]${escapeRegExp(product.id)}['"]`).test(source)).length,
    updatedCount: updates.length,
    updatedIds: updates,
  };
};

const hasImageData = (product) =>
  Boolean(product.imageUrl) ||
  (Array.isArray(product.colors) &&
    product.colors.some((color) => Array.isArray(color.images) && color.images.length > 0));

const syncMongoProducts = async (products) => {
  const { connectMongoDB, disconnectMongoDB } = require('../src/config/mongodb');
  const { Product } = require('../src/models');

  const operations = products
    .filter(hasImageData)
    .map((product) => ({
      updateOne: {
        filter: { id: product.id },
        update: {
          $set: {
            imageUrl: product.imageUrl || '',
            colors: Array.isArray(product.colors) ? product.colors : [],
          },
        },
      },
    }));

  if (dryRun || operations.length === 0) {
    return {
      operationCount: operations.length,
      matchedCount: 0,
      modifiedCount: 0,
      upsertedCount: 0,
    };
  }

  await connectMongoDB();

  try {
    const result = await Product.bulkWrite(operations, { ordered: false });
    return {
      operationCount: operations.length,
      matchedCount: result.matchedCount,
      modifiedCount: result.modifiedCount,
      upsertedCount: result.upsertedCount,
    };
  } finally {
    await disconnectMongoDB();
  }
};

const run = async () => {
  if (!shouldSyncFrontend && !shouldSyncMongo) {
    throw new Error('Hay truyen --frontend, --mongo hoac ca hai.');
  }

  const products = readProducts();
  const report = {
    dryRun,
    productsCount: products.length,
  };

  if (shouldSyncFrontend) {
    report.frontend = syncFrontendCatalog(products);
  }

  if (shouldSyncMongo) {
    report.mongo = await syncMongoProducts(products);
  }

  console.log(JSON.stringify(report, null, 2));
};

run().catch((error) => {
  console.error('[SYNC] Dong bo anh tu products.json that bai:', error);
  process.exitCode = 1;
});
