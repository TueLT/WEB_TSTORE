const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true, trim: true },
    productId: { type: String, required: true, index: true, trim: true },
    userId: { type: String, required: true, index: true, trim: true },
    name: { type: String, required: true, trim: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, default: '', trim: true },
    createdAt: { type: String, default: () => new Date().toISOString(), index: true },
  },
  {
    collection: 'product_reviews',
    id: false,
    strict: false,
    versionKey: false,
  }
);

module.exports = mongoose.model('Review', reviewSchema);
