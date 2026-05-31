const mongoose = require('mongoose');

const userProductBehaviorSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true, trim: true },
    identityKey: { type: String, required: true, index: true, trim: true },
    userId: { type: String, default: null, index: true },
    sessionId: { type: String, default: '', index: true, trim: true },
    productId: { type: String, required: true, index: true, trim: true },
    productName: { type: String, default: '', trim: true },
    brand: { type: String, default: '', index: true, trim: true },
    series: { type: String, default: '', index: true, trim: true },
    category: { type: String, default: '', index: true, trim: true },
    price: { type: Number, default: 0 },
    viewCount: { type: Number, default: 0 },
    lastViewEventKey: { type: String, default: '', index: true },
    firstViewedAt: { type: String, default: '' },
    lastViewedAt: { type: String, default: '', index: true },
    createdAt: { type: String, default: () => new Date().toISOString() },
    updatedAt: { type: String, default: () => new Date().toISOString() },
  },
  {
    collection: 'user_product_behaviors',
    id: false,
    strict: false,
    versionKey: false,
  }
);

module.exports = mongoose.model('UserProductBehavior', userProductBehaviorSchema);
