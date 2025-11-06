const mongoose = require('mongoose');

const PropertySchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    type: { type: String, enum: ['apartment', 'house', 'condo', 'townhouse'], required: true },
    size: { type: Number, default: 0 },
    bedrooms: { type: Number, default: 0 },
    bathrooms: { type: Number, default: 0 },
    address: { type: String, default: '' },
    rent: { type: Number, default: 0 },
    deposit: { type: Number, default: 0 },
    description: { type: String, default: '' },
    status: { type: String, enum: ['available', 'occupied'], default: 'available' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Property', PropertySchema);


