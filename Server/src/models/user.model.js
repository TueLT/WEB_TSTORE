const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true, trim: true },
    fullName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, unique: true, index: true, trim: true },
    email: { type: String, required: true, unique: true, index: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    resetPasswordTokenHash: { type: String, default: '', index: true },
    resetPasswordExpiresAt: { type: Date, default: null },
    passwordChangedAt: { type: String, default: '' },
    role: { type: String, enum: ['user', 'admin'], default: 'user', index: true },
    createdAt: { type: String, default: () => new Date().toISOString() },
  },
  {
    collection: 'users',
    id: false,
    strict: false,
    versionKey: false,
  }
);

module.exports = mongoose.model('User', userSchema);
