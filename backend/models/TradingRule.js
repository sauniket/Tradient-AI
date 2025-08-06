const mongoose = require('mongoose');

const tradingRuleSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  name: {
    type: String,
    required: [true, 'Rule name is required'],
    trim: true,
    maxlength: [100, 'Rule name cannot exceed 100 characters']
  },
  description: {
    type: String,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  symbol: {
    type: String,
    required: [true, 'Stock symbol is required'],
    uppercase: true,
    trim: true
  },
  type: {
    type: String,
    required: [true, 'Rule type is required'],
    enum: ['RSI', 'MACD', 'MOVING_AVERAGE', 'PRICE', 'VOLUME', 'CUSTOM']
  },
  condition: {
    type: String,
    required: [true, 'Condition is required'],
    enum: ['<', '<=', '=', '>=', '>', 'CROSSES_ABOVE', 'CROSSES_BELOW']
  },
  threshold: {
    type: Number,
    required: [true, 'Threshold value is required']
  },
  secondaryThreshold: {
    type: Number,
    // For conditions like MACD crossover, moving average crossover
  },
  timeframe: {
    type: String,
    enum: ['1m', '5m', '15m', '1h', '4h', '1d'],
    default: '1d'
  },
  action: {
    type: String,
    required: [true, 'Action is required'],
    enum: ['BUY', 'SELL', 'ALERT_ONLY']
  },
  quantity: {
    type: Number,
    min: [0, 'Quantity cannot be negative'],
    // Required if action is BUY or SELL
  },
  autoTrade: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastTriggered: {
    type: Date
  },
  triggerCount: {
    type: Number,
    default: 0
  },
  maxTriggers: {
    type: Number,
    default: -1, // -1 means unlimited
    min: [-1, 'Max triggers cannot be less than -1']
  },
  cooldownPeriod: {
    type: Number,
    default: 0, // Minutes to wait before allowing next trigger
    min: [0, 'Cooldown period cannot be negative']
  },
  notifications: {
    email: {
      type: Boolean,
      default: true
    },
    push: {
      type: Boolean,
      default: false
    },
    webhook: {
      type: Boolean,
      default: false
    },
    webhookUrl: {
      type: String,
      validate: {
        validator: function(v) {
          if (!this.notifications.webhook) return true;
          return /^https?:\/\/.+/.test(v);
        },
        message: 'Webhook URL must be a valid HTTP/HTTPS URL'
      }
    }
  },
  customIndicators: {
    // For custom rule types
    formula: String,
    parameters: mongoose.Schema.Types.Mixed
  },
  tags: [{
    type: String,
    trim: true
  }],
  priority: {
    type: Number,
    default: 1,
    min: [1, 'Priority must be at least 1'],
    max: [10, 'Priority cannot exceed 10']
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for rule status
tradingRuleSchema.virtual('status').get(function() {
  if (!this.isActive) return 'INACTIVE';
  if (this.maxTriggers > 0 && this.triggerCount >= this.maxTriggers) return 'MAX_TRIGGERS_REACHED';
  if (this.lastTriggered && this.cooldownPeriod > 0) {
    const cooldownEnd = new Date(this.lastTriggered.getTime() + this.cooldownPeriod * 60 * 1000);
    if (new Date() < cooldownEnd) return 'COOLDOWN';
  }
  return 'ACTIVE';
});

// Virtual for next trigger time
tradingRuleSchema.virtual('nextTriggerTime').get(function() {
  if (!this.lastTriggered || this.cooldownPeriod <= 0) return null;
  return new Date(this.lastTriggered.getTime() + this.cooldownPeriod * 60 * 1000);
});

// Index for better query performance
tradingRuleSchema.index({ userId: 1, symbol: 1 });
tradingRuleSchema.index({ isActive: 1, type: 1 });
tradingRuleSchema.index({ lastTriggered: -1 });
tradingRuleSchema.index({ priority: -1 });

// Pre-save middleware to validate rule
tradingRuleSchema.pre('save', function(next) {
  // Validate quantity is provided for BUY/SELL actions
  if ((this.action === 'BUY' || this.action === 'SELL') && !this.quantity) {
    return next(new Error('Quantity is required for BUY/SELL actions'));
  }
  
  // Validate secondary threshold for crossover conditions
  if ((this.condition === 'CROSSES_ABOVE' || this.condition === 'CROSSES_BELOW') && !this.secondaryThreshold) {
    return next(new Error('Secondary threshold is required for crossover conditions'));
  }
  
  next();
});

// Instance method to check if rule can be triggered
tradingRuleSchema.methods.canTrigger = function() {
  if (this.status !== 'ACTIVE') return false;
  return true;
};

// Instance method to trigger rule
tradingRuleSchema.methods.trigger = function(triggerData = {}) {
  if (!this.canTrigger()) {
    throw new Error(`Rule cannot be triggered. Status: ${this.status}`);
  }
  
  this.lastTriggered = new Date();
  this.triggerCount += 1;
  
  return this.save();
};

// Instance method to reset trigger count
tradingRuleSchema.methods.resetTriggers = function() {
  this.triggerCount = 0;
  this.lastTriggered = null;
  return this.save();
};

// Instance method to duplicate rule
tradingRuleSchema.methods.duplicate = function(newName) {
  const duplicate = new this.constructor({
    ...this.toObject(),
    _id: undefined,
    name: newName || `${this.name} (Copy)`,
    triggerCount: 0,
    lastTriggered: null,
    createdAt: undefined,
    updatedAt: undefined
  });
  
  return duplicate.save();
};

// Static method to find active rules for a symbol
tradingRuleSchema.statics.findActiveBySymbol = function(symbol) {
  return this.find({
    symbol: symbol.toUpperCase(),
    isActive: true
  }).sort({ priority: -1, createdAt: 1 });
};

// Static method to find rules by user
tradingRuleSchema.statics.findByUser = function(userId, options = {}) {
  const query = { userId };
  
  if (options.symbol) {
    query.symbol = options.symbol.toUpperCase();
  }
  
  if (options.type) {
    query.type = options.type;
  }
  
  if (options.isActive !== undefined) {
    query.isActive = options.isActive;
  }
  
  return this.find(query).sort({ priority: -1, createdAt: -1 });
};

// Static method to get rule statistics
tradingRuleSchema.statics.getStats = function(userId) {
  return this.aggregate([
    { $match: { userId: mongoose.Types.ObjectId(userId) } },
    {
      $group: {
        _id: null,
        totalRules: { $sum: 1 },
        activeRules: { $sum: { $cond: ['$isActive', 1, 0] } },
        totalTriggers: { $sum: '$triggerCount' },
        avgTriggers: { $avg: '$triggerCount' }
      }
    }
  ]);
};

module.exports = mongoose.model('TradingRule', tradingRuleSchema); 