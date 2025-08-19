const express = require('express');
const mongoose = require('mongoose');
const { asyncHandler, AppError } = require('../middleware/errorHandler');

// Optional models (will work even if missing)
let Portfolio, Prediction, Trade;
try { Portfolio = require('../models/Portfolio'); } catch {}
try { Prediction = require('../models/Prediction'); } catch {}
try { Trade = require('../models/Trade'); } catch {}

const router = express.Router();

// Helper: check DB connected
const dbConnected = () => mongoose.connection.readyState === 1;

// @route   GET /api/v1/analytics/portfolio
router.get('/portfolio', asyncHandler(async (req, res) => {
  const { period = '30d' } = req.query;

  let analytics = {
    period,
    totalReturn: 0,
    bestPerformer: null,
    worstPerformer: null,
    volatility: 0,
    sharpeRatio: 0,
    beta: 0,
    alpha: 0,
    dailyReturns: [],
    sectorAllocation: {},
    riskMetrics: { maxDrawdown: 0, var95: 0, cvar95: 0 }
  };

  if (dbConnected() && Portfolio && Portfolio.find) {
    const holdings = await Portfolio.find({ userId: req.user?._id });
    // TODO: compute analytics from holdings
    analytics.totalReturn = holdings.length; // placeholder
  }

  res.json({ success: true, data: { analytics } });
}));

// @route   GET /api/v1/analytics/predictions
router.get('/predictions', asyncHandler(async (req, res) => {
  const { period = '30d' } = req.query;

  let analytics = {
    period,
    overallAccuracy: 0,
    accuracyByHorizon: {},
    accuracyBySymbol: {},
    totalPredictions: 0,
    correctPredictions: 0,
    averageConfidence: 0.0,
    trendAccuracy: { up: 0.0, down: 0.0, sideways: 0.0 }
  };

  if (dbConnected() && Prediction && Prediction.find) {
    const preds = await Prediction.find({ userId: req.user?._id });
    analytics.totalPredictions = preds.length;
    // TODO: compute actual stats from preds
  }

  res.json({ success: true, data: { analytics } });
}));

// @route   GET /api/v1/analytics/trades
router.get('/trades', asyncHandler(async (req, res) => {
  const { period = '30d' } = req.query;

  let analytics = {
    period,
    totalTrades: 0,
    successfulTrades: 0,
    successRate: 0,
    totalPnL: 0,
    avgPnL: 0,
    bestTrade: null,
    worstTrade: null,
    winStreak: 0,
    lossStreak: 0,
    avgHoldingPeriod: 0,
    tradeFrequency: 0,
    profitFactor: 0,
    maxDrawdown: 0
  };

  if (dbConnected() && Trade && Trade.find) {
    const trades = await Trade.find({ userId: req.user?._id });
    analytics.totalTrades = trades.length;
    analytics.successfulTrades = trades.filter(t => t.pnl > 0).length;
    analytics.successRate = trades.length ? analytics.successfulTrades / trades.length : 0;
    analytics.totalPnL = trades.reduce((sum, t) => sum + (t.pnl || 0), 0);
    analytics.avgPnL = trades.length ? analytics.totalPnL / trades.length : 0;
    analytics.bestTrade = trades.reduce((best, t) => (!best || t.pnl > best.pnl) ? t : best, null);
    analytics.worstTrade = trades.reduce((worst, t) => (!worst || t.pnl < worst.pnl) ? t : worst, null);
  }

  res.json({ success: true, data: { analytics } });
}));

// @route   GET /api/v1/analytics/performance
router.get('/performance', asyncHandler(async (req, res) => {
  const { period = '30d' } = req.query;

  let performance = {
    period,
    totalReturn: 0,
    benchmarkReturn: 0,
    excessReturn: 0,
    sharpeRatio: 0,
    sortinoRatio: 0,
    calmarRatio: 0,
    maxDrawdown: 0,
    volatility: 0,
    beta: 0,
    alpha: 0,
    informationRatio: 0,
    treynorRatio: 0
  };

  if (dbConnected() && Portfolio && Portfolio.find) {
    const holdings = await Portfolio.find({ userId: req.user?._id });
    // TODO: calculate performance vs benchmark
  }

  res.json({ success: true, data: { performance } });
}));

module.exports = router;
