const mongoose = require('mongoose');

const productPageSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true, trim: true },
    slug: { type: String, default: '', index: true },
    productLine: { type: String, default: '', index: true },
    name: { type: String, required: true },
    series: { type: String, default: '', index: true },
    status: { type: String, default: '' },
    pricing: { type: mongoose.Schema.Types.Mixed, default: {} },
    releaseDate: { type: String, default: '' },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
    featureContent: { type: mongoose.Schema.Types.Mixed, default: {} },
    featureMedia: { type: mongoose.Schema.Types.Mixed, default: {} },
    technicalSpecs: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  {
    collection: 'product_pages',
    id: false,
    strict: false,
    versionKey: false,
  }
);

module.exports = mongoose.model('ProductPage', productPageSchema);
