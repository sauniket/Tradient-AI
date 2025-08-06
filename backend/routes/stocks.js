const express = require('express');
const { asyncHandler, AppError } = require('../middleware/errorHandler');
const { validateStockSearch, validateChartData } = require('../utils/validation');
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

// @route   GET /api/v1/stocks/search
// @desc    Search stocks
// @access  Public
router.get('/search', asyncHandler(async (req, res) => {
  const { error } = validateStockSearch(req.query);
  if (error) {
    throw new AppError(error.details[0].message, 400, 'VALIDATION_ERROR');
  }

  const { q, limit } = req.query;
  const stocks = await searchStocks(q, parseInt(limit));

  res.json({
    success: true,
    data: { stocks }
  });
}));

// @route   GET /api/v1/stocks/:symbol/quote
// @desc    Get stock quote
// @access  Public
router.get('/:symbol/quote', asyncHandler(async (req, res) => {
  const { symbol } = req.params;
  
  if (!symbol) {
    throw new AppError('Stock symbol is required', 400, 'SYMBOL_REQUIRED');
  }

  const quote = await getStockQuote(symbol);

  res.json({
    success: true,
    data: { quote }
  });
}));

// @route   GET /api/v1/stocks/:symbol/chart
// @desc    Get stock chart data
// @access  Public
router.get('/:symbol/chart', asyncHandler(async (req, res) => {
  const { symbol } = req.params;
  const { error } = validateChartData(req.query);
  
  if (error) {
    throw new AppError(error.details[0].message, 400, 'VALIDATION_ERROR');
  }

  if (!symbol) {
    throw new AppError('Stock symbol is required', 400, 'SYMBOL_REQUIRED');
  }

  const { period, interval } = req.query;
  const chart = await getStockChart(symbol, period, interval);

  res.json({
    success: true,
    data: { chart }
  });
}));

// @route   GET /api/v1/stocks/:symbol/indicators
// @desc    Get technical indicators for a stock
// @access  Public
router.get('/:symbol/indicators', asyncHandler(async (req, res) => {
  const { symbol } = req.params;
  const { indicator = 'RSI', interval = 'daily', timePeriod = 14 } = req.query;

  if (!symbol) {
    throw new AppError('Stock symbol is required', 400, 'SYMBOL_REQUIRED');
  }

  try {
    const indicators = await getTechnicalIndicators(symbol, indicator, interval, parseInt(timePeriod));

    res.json({
      success: true,
      data: { indicators }
    });
  } catch (error) {
    if (error.code === 'NO_DATA') {
      res.json({
        success: true,
        data: { 
          indicators: {
            symbol: symbol.toUpperCase(),
            indicator,
            interval,
            timePeriod,
            data: []
          }
        }
      });
    } else {
      throw error;
    }
  }
}));

// @route   GET /api/v1/stocks/:symbol/profile
// @desc    Get company profile
// @access  Public
router.get('/:symbol/profile', asyncHandler(async (req, res) => {
  const { symbol } = req.params;

  if (!symbol) {
    throw new AppError('Stock symbol is required', 400, 'SYMBOL_REQUIRED');
  }

  const profile = await getCompanyProfile(symbol);

  res.json({
    success: true,
    data: { profile }
  });
}));

// @route   GET /api/v1/stocks/:symbol/news
// @desc    Get news for a stock
// @access  Public
router.get('/:symbol/news', asyncHandler(async (req, res) => {
  const { symbol } = req.params;
  const { from, to } = req.query;

  if (!symbol) {
    throw new AppError('Stock symbol is required', 400, 'SYMBOL_REQUIRED');
  }

  const news = await getStockNews(symbol, from, to);

  res.json({
    success: true,
    data: { news }
  });
}));

// @route   GET /api/v1/stocks/market/overview
// @desc    Get market overview (gainers, losers, most active)
// @access  Public
router.get('/market/overview', asyncHandler(async (req, res) => {
  const marketData = await getMarketData();

  res.json({
    success: true,
    data: { marketData }
  });
}));

module.exports = router; 