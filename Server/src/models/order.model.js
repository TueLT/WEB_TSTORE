const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true, trim: true },
    code: { type: String, required: true, unique: true, index: true, trim: true },
    userId: { type: String, default: null, index: true },
    source: { type: String, default: null },
    customer: { type: mongoose.Schema.Types.Mixed, default: {} },
    paymentMethod: { type: String, required: true },
    paymentStatus: { type: String, required: true, index: true },
    orderStatus: { type: String, required: true, index: true },
    amount: { type: Number, default: 0 },
    totals: { type: mongoose.Schema.Types.Mixed, default: {} },
    items: { type: [mongoose.Schema.Types.Mixed], default: [] },
    createdAt: { type: String, default: () => new Date().toISOString(), index: true },
    updatedAt: { type: String, default: () => new Date().toISOString() },
  },
  {
    collection: 'orders',
    id: false,
    strict: false,
    versionKey: false,
  }
);

module.exports = mongoose.model('Order', orderSchema);
