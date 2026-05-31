const { ProductPage } = require('../models');
const { stripMongoFields } = require('../utils/mongo');
const { normalizeText } = require('../utils/common');
const { createHttpError } = require('../utils/httpError');

const findProductPageByIdentifier = async (identifier = '') => {
  if (!identifier) {
    return null;
  }

  const directMatch = stripMongoFields(
    await ProductPage.findOne({
      $or: [{ id: identifier }, { slug: identifier }],
    }).lean()
  );

  if (directMatch) {
    return directMatch;
  }

  const normalizedIdentifier = normalizeText(identifier);
  const productPages = stripMongoFields(await ProductPage.find({}).lean());

  return (
    productPages.find(
      (item) =>
        normalizeText(item.id) === normalizedIdentifier ||
        normalizeText(item.slug) === normalizedIdentifier
    ) || null
  );
};

const buildProductPagePayload = (page = null) => {
  if (!page) {
    return null;
  }

  return {
    ...page,
    featureContent: page.featureContent || {},
    featureMedia: page.featureMedia || {},
    technicalSpecs: page.technicalSpecs || {},
  };
};

const getProductPages = async ({ line, series, q } = {}) => {
  let pages = stripMongoFields(await ProductPage.find({}).lean());

  if (line) {
    const normalizedLine = normalizeText(line);
    pages = pages.filter((item) => normalizeText(item.productLine) === normalizedLine);
  }

  if (series) {
    const normalizedSeries = normalizeText(series);
    pages = pages.filter((item) => normalizeText(item.series) === normalizedSeries);
  }

  if (q) {
    const normalizedQuery = normalizeText(q);
    pages = pages.filter((item) =>
      normalizeText(`${item.name} ${item.slug} ${item.series}`).includes(normalizedQuery)
    );
  }

  return pages.map((item) => ({
    id: item.id,
    slug: item.slug,
    productLine: item.productLine,
    name: item.name,
    series: item.series,
    status: item.status,
    basePrice: item.pricing?.basePrice || null,
    releaseDate: item.releaseDate || null,
    updatedAt: item.metadata?.updatedAt || null,
  }));
};

const getProductPageById = async (id = '') => {
  const page = await findProductPageByIdentifier(id);

  if (!page) {
    throw createHttpError(404, 'Khong tim thay du lieu trang san pham.');
  }

  return buildProductPagePayload(page);
};

module.exports = {
  getProductPageById,
  getProductPages,
};
