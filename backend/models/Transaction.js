const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  from: {
    type: String,
    required: true,
    trim: true
  },
  to: {
    type: String,
    required: true,
    trim: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  type: {
    type: String,
    required: true,
    enum: ['creation', 'shipment', 'price_update', 'sale']
  },
  actor: {
    type: String,
    trim: true
  },
  notes: {
    type: String,
    trim: true
  },
  price: {
    type: Number,
    min: 0
  },
  carrier: {
    type: String,
    trim: true
  },
  trackingNumber: {
    type: String,
    trim: true
  },
  blockchainTxHash: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

// Index for efficient queries
transactionSchema.index({ productId: 1, timestamp: -1 });
transactionSchema.index({ type: 1 });
transactionSchema.index({ timestamp: -1 });

module.exports = mongoose.model('Transaction', transactionSchema);