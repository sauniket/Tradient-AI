const express = require('express');
const mongoose = require('mongoose');
const { asyncHandler, AppError } = require('../middleware/errorHandler');
const { validateStockSearch, validateChartData } = require('../utils/validation');
const User = require('../models/User');
const {
  getStockQuote,
  searchStocks,
  getStockChart,
  getTechnicalIndicators,
  getCompanyProfile,
  getStockNews,
  getMarketData
} = require('../services/stockAPI');

const router = express.Router();

// ===== Offline cache helpers =====
async function getOfflineCache(userId) {
  const user = await User.findById(userId);
  return user?.preferences?.offlineStocks || {};
}

async function saveOfflineCache(userId, cache) {
  const user = await User.findById(userId);
  if (!user.preferences) user.preferences = {};
  user.preferences.offlineStocks = cache;
  await user.save();
}

// ===== Search Stocks =====
router.get('/search', asyncHandler(async (req, res) => {
  const { error } = validateStockSearch(req.query);
  if (error) throw new AppError(error.details[0].message, 400, 'VALIDATION_ERROR');

  const { q, limit } = req.query;
  let stocks;

  try {
    stocks = await searchStocks(q, parseInt(limit));
  } catch (err) {
    console.error('Stock search API failed:', err.message);
    const cache = await getOfflineCache(req.user?._id);
    stocks = cache.search?.[q] || [];
  }

  // Save to cache if online
  if (stocks?.length && req.user) {
    const cache = await getOfflineCache(req.user._id);
    if (!cache.search) cache.search = {};
    cache.search[q] = stocks;
    await saveOfflineCache(req.user._id, cache);
  }

  res.json({ success: true, data: { stocks } });
}));

// ===== Stock Quote =====
router.get('/:symbol/quote', asyncHandler(async (req, res) => {
  const { symbol } = req.params;
  if (!symbol) throw new AppError('Stock symbol is required', 400, 'SYMBOL_REQUIRED');

  let quote;
  try {
    quote = await getStockQuote(symbol);
  } catch (err) {
    console.error('Quote API failed:', err.message);
    const cache = await getOfflineCache(req.user?._id);
    quote = cache.quotes?.[symbol.toUpperCase()] || {
      symbol: symbol.toUpperCase(),
      price: null,
      note: 'Offline cached data not available'
    };
  }

  // Save to cache
  if (quote && req.user) {
    const cache = await getOfflineCache(req.user._id);
    if (!cache.quotes) cache.quotes = {};
    cache.quotes[symbol.toUpperCase()] = quote;
    await saveOfflineCache(req.user._id, cache);
  }

  res.json({ success: true, data: { quote } });
}));

// ===== Stock Chart =====
router.get('/:symbol/chart', asyncHandler(async (req, res) => {
  const { symbol } = req.params;
  const { error } = validateChartData(req.query);
  if (error) throw new AppError(error.details[0].message, 400, 'VALIDATION_ERROR');
  if (!symbol) throw new AppError('Stock symbol is required', 400, 'SYMBOL_REQUIRED');

  const { period, interval } = req.query;
  let chart;
  try {
    chart = await getStockChart(symbol, period, interval);
  } catch (err) {
    console.error('Chart API failed:', err.message);
    const cache = await getOfflineCache(req.user?._id);
    chart = cache.charts?.[`${symbol}_${period}_${interval}`] || [];
  }

  // Save to cache
  if (chart && req.user) {
    const cache = await getOfflineCache(req.user._id);
    if (!cache.charts) cache.charts = {};
    cache.charts[`${symbol}_${period}_${interval}`] = chart;
    await saveOfflineCache(req.user._id, cache);
  }

  res.json({ success: true, data: { chart } });
}));

// ===== Technical Indicators =====
router.get('/:symbol/indicators', asyncHandler(async (req, res) => {
  const { symbol } = req.params;
  const { indicator = 'RSI', interval = 'daily', timePeriod = 14 } = req.query;
  if (!symbol) throw new AppError('Stock symbol is required', 400, 'SYMBOL_REQUIRED');

  let indicators;
  try {
    indicators = await getTechnicalIndicators(symbol, indicator, interval, parseInt(timePeriod));
  } catch (err) {
    console.error('Indicators API failed:', err.message);
    const cache = await getOfflineCache(req.user?._id);
    indicators = cache.indicators?.[`${symbol}_${indicator}_${interval}_${timePeriod}`] || {
      symbol: symbol.toUpperCase(),
      indicator,
      interval,
      timePeriod,
      data: []
    };
  }

  // Save to cache
  if (indicators && req.user) {
    const cache = await getOfflineCache(req.user._id);
    if (!cache.indicators) cache.indicators = {};
    cache.indicators[`${symbol}_${indicator}_${interval}_${timePeriod}`] = indicators;
    await saveOfflineCache(req.user._id, cache);
  }

  res.json({ success: true, data: { indicators } });
}));

// ===== Company Profile =====
router.get('/:symbol/profile', asyncHandler(async (req, res) => {
  const { symbol } = req.params;
  if (!symbol) throw new AppError('Stock symbol is required', 400, 'SYMBOL_REQUIRED');

  let profile;
  try {
    profile = await getCompanyProfile(symbol);
  } catch (err) {
    console.error('Profile API failed:', err.message);
    const cache = await getOfflineCache(req.user?._id);
    profile = cache.profiles?.[symbol.toUpperCase()] || {};
  }

  // Save to cache
  if (profile && req.user) {
    const cache = await getOfflineCache(req.user._id);
    if (!cache.profiles) cache.profiles = {};
    cache.profiles[symbol.toUpperCase()] = profile;
    await saveOfflineCache(req.user._id, cache);
  }

  res.json({ success: true, data: { profile } });
}));

// ===== Stock News =====
router.get('/:symbol/news', asyncHandler(async (req, res) => {
  const { symbol } = req.params;
  const { from, to } = req.query;
  if (!symbol) throw new AppError('Stock symbol is required', 400, 'SYMBOL_REQUIRED');

  let news;
  try {
    news = await getStockNews(symbol, from, to);
  } catch (err) {
    console.error('News API failed:', err.message);
    const cache = await getOfflineCache(req.user?._id);
    news = cache.news?.[symbol.toUpperCase()] || [];
  }

  // Save to cache
  if (news && req.user) {
    const cache = await getOfflineCache(req.user._id);
    if (!cache.news) cache.news = {};
    cache.news[symbol.toUpperCase()] = news;
    await saveOfflineCache(req.user._id, cache);
  }

  res.json({ success: true, data: { news } });
}));

// ===== Market Overview =====
router.get('/market/overview', asyncHandler(async (req, res) => {
  let marketData;
  try {
    marketData = await getMarketData();
  } catch (err) {
    console.error('Market API failed:', err.message);
    const cache = await getOfflineCache(req.user?._id);
    marketData = cache.marketData || { gainers: [], losers: [], mostActive: [] };
  }

  // Save to cache
  if (marketData && req.user) {
    const cache = await getOfflineCache(req.user._id);
    cache.marketData = marketData;
    await saveOfflineCache(req.user._id, cache);
  }

  res.json({ success: true, data: { marketData } });
}));

module.exports = router;
