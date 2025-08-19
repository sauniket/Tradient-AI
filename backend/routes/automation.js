// automation.js (safe updated)
const express = require('express');
const mongoose = require('mongoose');
const { asyncHandler, AppError } = require('../middleware/errorHandler');
const { requirePlan } = require('../middleware/auth');

//const AutomationSettings = require('../models/AutomationSettings'); // optional
const Trade = require('../models/Trade'); // optional, for history
const User = require('../models/User');

const router = express.Router();

// Helper to load settings (fallback to user doc)
async function loadSettingsForUser(userId) {
  if (mongoose.connection.readyState === 1 && AutomationSettings && AutomationSettings.findOne) {
    const s = await AutomationSettings.findOne({ userId });
    if (s) return s;
  }
  // fallback: use user's saved automation prefs
  const u = await User.findById(userId);
  u.automation = u.automation || {};
  return {
    userId,
    automationEnabled: !!u.automation.enabled,
    paperTrading: 'paperTrading' in u.automation ? u.automation.paperTrading : true,
    realTrading: 'realTrading' in u.automation ? u.automation.realTrading : false,
    maxTradeAmount: u.automation.maxTradeAmount || 1000,
    riskLevel: u.automation.riskLevel || 'medium'
  };
}

// @route   GET /api/v1/automation/status
router.get('/status', requirePlan('basic'), asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const settings = await loadSettingsForUser(userId);

  let totalTrades = 0, successfulTrades = 0, totalPnL = 0, lastTrade = null;
  if (mongoose.connection.readyState === 1 && Trade && Trade.find) {
    const trades = await Trade.find({ userId }).sort({ createdAt: -1 }).limit(500);
    totalTrades = trades.length;
    successfulTrades = trades.filter(t => t.status === 'COMPLETED' && t.pnl > 0).length;
    totalPnL = trades.reduce((s, t) => s + (t.pnl || 0), 0);
    lastTrade = trades.length ? trades[0] : null;
  }

  res.json({
    success: true,
    data: {
      status: {
        automationEnabled: !!settings.automationEnabled,
        paperTrading: !!settings.paperTrading,
        realTrading: !!settings.realTrading,
        totalTrades,
        successfulTrades,
        totalPnL,
        lastTrade,
        maxTradeAmount: settings.maxTradeAmount,
        riskLevel: settings.riskLevel
      }
    }
  });
}));

// @route   POST /api/v1/automation/enable
router.post('/enable', requirePlan('basic'), asyncHandler(async (req, res) => {
  const { paperTrading = true, realTrading = false, maxTradeAmount = 1000, riskLevel = 'medium' } = req.body;
  const userId = req.user._id;

  if (mongoose.connection.readyState === 1 && AutomationSettings && AutomationSettings.findOneAndUpdate) {
    const settings = await AutomationSettings.findOneAndUpdate(
      { userId },
      { $set: { automationEnabled: true, paperTrading, realTrading, maxTradeAmount, riskLevel } },
      { upsert: true, new: true }
    );
    return res.json({ success: true, message: 'Automation enabled successfully', data: settings });
  }

  const u = await User.findById(userId);
  u.automation = u.automation || {};
  Object.assign(u.automation, { enabled: true, paperTrading, realTrading, maxTradeAmount, riskLevel });
  await u.save();

  res.json({ success: true, message: 'Automation enabled successfully', data: u.automation });
}));

// @route   POST /api/v1/automation/disable
router.post('/disable', requirePlan('basic'), asyncHandler(async (req, res) => {
  const userId = req.user._id;

  if (mongoose.connection.readyState === 1 && AutomationSettings && AutomationSettings.findOneAndUpdate) {
    await AutomationSettings.findOneAndUpdate({ userId }, { $set: { automationEnabled: false } }, { upsert: true });
  } else {
    const u = await User.findById(userId);
    u.automation = u.automation || {};
    u.automation.enabled = false;
    await u.save();
  }

  res.json({ success: true, message: 'Automation disabled successfully', data: { automationEnabled: false } });
}));

// @route   GET /api/v1/automation/trades
router.get('/trades', requirePlan('basic'), asyncHandler(async (req, res) => {
  const { limit = 50, offset = 0, symbol } = req.query;
  const userId = req.user._id;

  if (mongoose.connection.readyState === 1 && Trade && Trade.find) {
    const q = { userId };
    if (symbol) q.symbol = symbol.toUpperCase();
    const total = await Trade.countDocuments(q);
    const trades = await Trade.find(q).sort({ createdAt: -1 }).skip(parseInt(offset)).limit(parseInt(limit));
    return res.json({ success: true, data: { trades, total, limit: +limit, offset: +offset } });
  }

  const u = await User.findById(userId);
  const offlineTrades = u.automation?.offlineTrades || [];
  res.json({ success: true, data: { trades: offlineTrades, total: offlineTrades.length, limit: +limit, offset: +offset } });
}));

// @route   POST /api/v1/automation/paper-trade
router.post('/paper-trade', requirePlan('basic'), asyncHandler(async (req, res) => {
  const { symbol, action, quantity, price } = req.body;
  if (!symbol || !action || !quantity || !price) {
    throw new AppError('Symbol, action, quantity, and price are required', 400, 'MISSING_FIELDS');
  }
  if (!['BUY', 'SELL'].includes(action.toUpperCase())) {
    throw new AppError('Action must be BUY or SELL', 400, 'INVALID_ACTION');
  }

  const trade = {
    id: 'trade_' + Date.now(),
    userId: req.user._id,
    symbol: symbol.toUpperCase(),
    action: action.toUpperCase(),
    quantity: parseInt(quantity),
    price: parseFloat(price),
    total: parseInt(quantity) * parseFloat(price),
    type: 'PAPER',
    status: 'COMPLETED',
    pnl: 0,
    createdAt: new Date()
  };

  if (mongoose.connection.readyState === 1 && Trade && Trade.create) {
    try {
      const saved = await Trade.create(trade);
      return res.status(201).json({ success: true, message: 'Paper trade executed successfully', data: { trade: saved } });
    } catch (err) {
      console.error('Trade create failed, storing offline', err);
    }
  }

  const u = await User.findById(req.user._id);
  u.automation = u.automation || {};
  u.automation.offlineTrades = u.automation.offlineTrades || [];
  u.automation.offlineTrades.unshift(trade);
  await u.save();

  res.status(201).json({ success: true, message: 'Paper trade executed successfully', data: { trade } });
}));

// @route   GET /api/v1/automation/performance
router.get('/performance', requirePlan('basic'), asyncHandler(async (req, res) => {
  const { period = '30d' } = req.query;
  const userId = req.user._id;

  let performance = {
    period, totalTrades: 0, successfulTrades: 0, successRate: 0,
    totalPnL: 0, avgPnL: 0, bestTrade: null, worstTrade: null
  };

  let trades = [];
  if (mongoose.connection.readyState === 1 && Trade && Trade.find) {
    trades = await Trade.find({ userId }).sort({ createdAt: -1 }).limit(1000);
  } else {
    const u = await User.findById(userId);
    trades = u.automation?.offlineTrades || [];
  }

  performance.totalTrades = trades.length;
  performance.successfulTrades = trades.filter(t => t.pnl && t.pnl > 0).length;
  performance.totalPnL = trades.reduce((s, t) => s + (t.pnl || 0), 0);
  performance.avgPnL = performance.totalTrades ? performance.totalPnL / performance.totalTrades : 0;
  performance.bestTrade = trades.reduce((best, t) => (!best || (t.pnl || 0) > (best.pnl || 0)) ? t : best, null);
  performance.worstTrade = trades.reduce((worst, t) => (!worst || (t.pnl || 0) < (worst.pnl || 0)) ? t : worst, null);
  performance.successRate = performance.totalTrades ? performance.successfulTrades / performance.totalTrades : 0;

  res.json({ success: true, data: { performance } });
}));

// @route   GET /api/v1/automation/settings
router.get('/settings', requirePlan('basic'), asyncHandler(async (req, res) => {
  const settings = await loadSettingsForUser(req.user._id);
  res.json({ success: true, data: { settings } });
}));

// @route   PUT /api/v1/automation/settings
router.put('/settings', requirePlan('basic'), asyncHandler(async (req, res) => {
  const updates = req.body;
  const userId = req.user._id;

  if (mongoose.connection.readyState === 1 && AutomationSettings && AutomationSettings.findOneAndUpdate) {
    const updated = await AutomationSettings.findOneAndUpdate({ userId }, { $set: updates }, { upsert: true, new: true });
    return res.json({ success: true, message: 'Automation settings updated successfully', data: updated });
  }

  const u = await User.findById(userId);
  u.automation = u.automation || {};
  Object.assign(u.automation, updates);
  await u.save();

  res.json({ success: true, message: 'Automation settings updated successfully', data: u.automation });
}));

module.exports = router;
