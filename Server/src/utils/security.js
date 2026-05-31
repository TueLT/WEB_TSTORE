const crypto = require('crypto');

const hashPassword = (plainText = '') =>
  crypto.createHash('sha256').update(String(plainText)).digest('hex');

const hashToken = (plainText = '') =>
  crypto.createHash('sha256').update(String(plainText)).digest('hex');

const createAccessToken = (userId) => {
  const raw = `${userId}:${Date.now()}:${crypto.randomBytes(18).toString('hex')}`;
  return Buffer.from(raw)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
};

const decodeBase64Url = (value = '') => {
  const normalized = String(value).replace(/-/g, '+').replace(/_/g, '/');
  const padLength = (4 - (normalized.length % 4)) % 4;
  return Buffer.from(`${normalized}${'='.repeat(padLength)}`, 'base64').toString('utf8');
};

const createPasswordResetToken = () => crypto.randomBytes(24).toString('hex');

const randomHex = (size = 4) => crypto.randomBytes(size).toString('hex');

module.exports = {
  createAccessToken,
  createPasswordResetToken,
  decodeBase64Url,
  hashPassword,
  hashToken,
  randomHex,
};
