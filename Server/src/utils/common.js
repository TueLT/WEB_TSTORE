const cloneData = (value) => JSON.parse(JSON.stringify(value));

const normalizeText = (value = '') => String(value).trim().toLowerCase();

const normalizeSlugValue = (value = '') =>
  normalizeText(value)
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

module.exports = {
  cloneData,
  normalizeText,
  normalizeSlugValue,
};
