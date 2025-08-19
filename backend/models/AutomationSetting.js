const mongoose = require('mongoose');

const AutomationSettingsSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  automationEnabled: { type: Boolean, default: false },
  paperTrading: { type: Boolean, default: true },
  realTrading: { type: Boolean, default: false },
  maxTradeAmount: { type: Number, default: 1000 },
  riskLevel: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  stopLoss: { type: Number, default: 0.05 },
  takeProfit: { type: Number, default: 0.1 },
  maxOpenTrades: { type: Number, default: 5 },
  tradingHours: {
    start: { type: String, default: '09:30' },
    end: { type: String, default: '16:00' }
  },
  allowedSymbols: [String],
  excludedSymbols: [String]
}, { timestamps: true });

module.exports = mongoose.model('AutomationSettings', AutomationSettingsSchema);
