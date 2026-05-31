const mongoose = require('mongoose');

const productQuestionSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true, trim: true },
    productId: { type: String, required: true, index: true, trim: true },
    userId: { type: String, default: '', index: true, trim: true },
    name: { type: String, required: true, trim: true },
    question: { type: String, required: true, trim: true },
    answer: { type: String, default: '', trim: true },
    answeredBy: { type: String, default: '', trim: true },
    answeredByName: { type: String, default: '', trim: true },
    answeredAt: { type: String, default: '', index: true },
    status: {
      type: String,
      enum: ['pending', 'answered'],
      default: 'pending',
      index: true,
    },
    createdAt: { type: String, default: () => new Date().toISOString(), index: true },
    updatedAt: { type: String, default: () => new Date().toISOString() },
  },
  {
    collection: 'product_questions',
    id: false,
    strict: false,
    versionKey: false,
  }
);

module.exports = mongoose.model('ProductQuestion', productQuestionSchema);
