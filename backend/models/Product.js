const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  origin: {
    type: String,
    required: true,
    trim: true
  },
  currentLocation: {
    type: String,
    required: true,
    trim: true
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  history: [{
    stage: {
      type: String,
      required: true,
      enum: ['Harvested', 'In Transit', 'At Warehouse', 'At Retail', 'Sold']
    },
    location: {
      type: String,
      required: true
    },
    timestamp: {
      type: Date,
      default: Date.now
    },
    actor: {
      type: String,
      trim: true
    },
    notes: {
      type: String,
      trim: true
    },
    carrier: {
      type: String,
      trim: true
    },
    trackingNumber: {
      type: String,
      trim: true
    }
  }],
  farmerName: {
    type: String,
    trim: true
  },
  quantity: {
    type: Number,
    min: 0
  },
  harvestDate: {
    type: Date
  },
  blockchainId: {
    type: Number,
    unique: true
  },
  isFlagged: {
    type: Boolean,
    default: false
  },
  flagReason: {
    type: String,
    trim: true
  },
  trustScore: {
    type: Number,
    min: 0,
    max: 100,
    default: 100
  }
}, {
  timestamps: true
});

// Index for efficient queries
productSchema.index({ name: 1, origin: 1 });
productSchema.index({ currentLocation: 1 });
productSchema.index({ 'history.timestamp': -1 });

module.exports = mongoose.model('Product', productSchema);