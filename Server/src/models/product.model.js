const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true, trim: true },
    name: { type: String, required: true, trim: true },
    brand: { type: String, default: '', index: true, trim: true },
    series: { type: String, default: '', index: true },
    category: { type: String, required: true, index: true },
    icon: { type: String, default: '' },
    imageUrl: { type: String, default: '' },
    priceBase: { type: Number, default: 0 },
    features: { type: [mongoose.Schema.Types.Mixed], default: [] },
    storages: { type: [mongoose.Schema.Types.Mixed], default: [] },
    colors: { type: [mongoose.Schema.Types.Mixed], default: [] },
    stock: { type: Number, default: 0 },
    status: { type: String, default: '' },
    sku: { type: String, default: '' },
    releaseDate: { type: String, default: '' },
    boxContents: { type: [mongoose.Schema.Types.Mixed], default: [] },
    disclaimer: { type: String, default: '' },
  },
  {
    collection: 'products',
    id: false,
    strict: false,
    versionKey: false,
  }
);

module.exports = mongoose.model('Product', productSchema);
