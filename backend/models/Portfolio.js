const mongoose = require('mongoose');

const stockHoldingSchema = new mongoose.Schema({
  symbol: {
    type: String,
    required: [true, 'Stock symbol is required'],
    uppercase: true,
    trim: true
  },
  quantity: {
    type: Number,
    required: [true, 'Quantity is required'],
    min: [0, 'Quantity cannot be negative']
  },
  buyPrice: {
    type: Number,
    required: [true, 'Buy price is required'],
    min: [0, 'Buy price cannot be negative']
  },
  buyDate: {
    type: Date,
    required: [true, 'Buy date is required'],
    default: Date.now
  },
  currentPrice: {
    type: Number,
    default: 0
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  },
  notes: {
    type: String,
    maxlength: [500, 'Notes cannot exceed 500 characters']
  },
  tags: [{
    type: String,
    trim: true
  }]
}, {
  timestamps: true
});

// Virtual for current value
stockHoldingSchema.virtual('currentValue').get(function() {
  return this.quantity * this.currentPrice;
});

// Virtual for total cost
stockHoldingSchema.virtual('totalCost').get(function() {
  return this.quantity * this.buyPrice;
});

// Virtual for profit/loss
stockHoldingSchema.virtual('pnL').get(function() {
  return this.currentValue - this.totalCost;
});

// Virtual for profit/loss percentage
stockHoldingSchema.virtual('pnLPercentage').get(function() {
  if (this.totalCost === 0) return 0;
  return ((this.pnL / this.totalCost) * 100);
});

const portfolioSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required'],
    unique: true
  },
  stocks: [stockHoldingSchema],
  totalValue: {
    type: Number,
    default: 0
  },
  totalCost: {
    type: Number,
    default: 0
  },
  totalPnL: {
    type: Number,
    default: 0
  },
  totalPnLPercentage: {
    type: Number,
    default: 0
  },
  currency: {
    type: String,
    default: 'USD',
    uppercase: true
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  },
  isPublic: {
    type: Boolean,
    default: false
  },
  performance: {
    dailyReturn: {
      type: Number,
      default: 0
    },
    weeklyReturn: {
      type: Number,
      default: 0
    },
    monthlyReturn: {
      type: Number,
      default: 0
    },
    yearlyReturn: {
      type: Number,
      default: 0
    },
    bestPerformer: {
      symbol: String,
      return: Number
    },
    worstPerformer: {
      symbol: String,
      return: Number
    }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Index for better query performance
portfolioSchema.index({ userId: 1 });
portfolioSchema.index({ 'stocks.symbol': 1 });
portfolioSchema.index({ totalValue: -1 });

// Pre-save middleware to calculate totals
portfolioSchema.pre('save', function(next) {
  this.calculateTotals();
  next();
});

// Instance method to calculate portfolio totals
portfolioSchema.methods.calculateTotals = function() {
  this.totalCost = this.stocks.reduce((sum, stock) => sum + stock.totalCost, 0);
  this.totalValue = this.stocks.reduce((sum, stock) => sum + stock.currentValue, 0);
  this.totalPnL = this.totalValue - this.totalCost;
  this.totalPnLPercentage = this.totalCost > 0 ? (this.totalPnL / this.totalCost) * 100 : 0;
  this.lastUpdated = new Date();
};

// Instance method to add stock to portfolio
portfolioSchema.methods.addStock = function(symbol, quantity, buyPrice, buyDate = new Date(), notes = '') {
  const existingStock = this.stocks.find(stock => stock.symbol === symbol.toUpperCase());
  
  if (existingStock) {
    // Update existing stock (average cost method)
    const totalQuantity = existingStock.quantity + quantity;
    const totalCost = (existingStock.quantity * existingStock.buyPrice) + (quantity * buyPrice);
    existingStock.quantity = totalQuantity;
    existingStock.buyPrice = totalCost / totalQuantity;
    existingStock.notes = notes || existingStock.notes;
  } else {
    // Add new stock
    this.stocks.push({
      symbol: symbol.toUpperCase(),
      quantity,
      buyPrice,
      buyDate,
      notes
    });
  }
  
  this.calculateTotals();
  return this.save();
};

// Instance method to remove stock from portfolio
portfolioSchema.methods.removeStock = function(symbol, quantity) {
  const stockIndex = this.stocks.findIndex(stock => stock.symbol === symbol.toUpperCase());
  
  if (stockIndex === -1) {
    throw new Error('Stock not found in portfolio');
  }
  
  const stock = this.stocks[stockIndex];
  
  if (quantity >= stock.quantity) {
    // Remove entire stock
    this.stocks.splice(stockIndex, 1);
  } else {
    // Reduce quantity
    stock.quantity -= quantity;
  }
  
  this.calculateTotals();
  return this.save();
};

// Instance method to update stock prices
portfolioSchema.methods.updateStockPrices = function(priceUpdates) {
  this.stocks.forEach(stock => {
    if (priceUpdates[stock.symbol]) {
      stock.currentPrice = priceUpdates[stock.symbol];
      stock.lastUpdated = new Date();
    }
  });
  
  this.calculateTotals();
  return this.save();
};

// Static method to find by user ID
portfolioSchema.statics.findByUserId = function(userId) {
  return this.findOne({ userId }).populate('userId', 'firstName lastName email');
};

// Static method to get top portfolios by value
portfolioSchema.statics.getTopPortfolios = function(limit = 10) {
  return this.find({ isPublic: true })
    .sort({ totalValue: -1 })
    .limit(limit)
    .populate('userId', 'firstName lastName');
};

module.exports = mongoose.model('Portfolio', portfolioSchema); 