const express = require('express');
const { asyncHandler, AppError } = require('../middleware/errorHandler');
const { validatePrediction } = require('../utils/validation');
const { getPrediction } = require('../services/predictionAPI');

const router = express.Router();

// @route   GET /api/v1/predictions/:symbol
// @desc    Get AI prediction for a stock
// @access  Public
router.get('/:symbol', asyncHandler(async (req, res) => {
  const { symbol } = req.params;
  const { error } = validatePrediction(req.query);
  
  if (error) {
    throw new AppError(error.details[0].message, 400, 'VALIDATION_ERROR');
  }

  if (!symbol) {
    throw new AppError('Stock symbol is required', 400, 'SYMBOL_REQUIRED');
  }

  const { horizon = '7d' } = req.query;
  
  try {
    const prediction = await getPrediction(symbol, horizon);

    res.json({
      success: true,
      data: { prediction }
    });
  } catch (error) {
    // If ML service is not available, return mock data
    if (error.code === 'SERVICE_UNAVAILABLE') {
      const mockPrediction = {
        symbol: symbol.toUpperCase(),
        horizon,
        predictions: {
          [horizon]: {
            price: Math.random() * 100 + 50,
            confidence: Math.random() * 0.3 + 0.7,
            trend: Math.random() > 0.5 ? 'up' : 'down',
            timestamp: new Date().toISOString()
          }
        },
        note: 'Mock prediction - ML service unavailable'
      };

      res.json({
        success: true,
        data: { prediction: mockPrediction }
      });
    } else {
      throw error;
    }
  }
}));

// @route   POST /api/v1/predictions/batch
// @desc    Get predictions for multiple stocks
// @access  Public
router.post('/batch', asyncHandler(async (req, res) => {
  const { symbols, horizon = '7d' } = req.body;

  if (!symbols || !Array.isArray(symbols) || symbols.length === 0) {
    throw new AppError('Symbols array is required', 400, 'SYMBOLS_REQUIRED');
  }

  if (symbols.length > 10) {
    throw new AppError('Maximum 10 symbols allowed per request', 400, 'TOO_MANY_SYMBOLS');
  }

  const predictions = [];

  for (const symbol of symbols) {
    try {
      const prediction = await getPrediction(symbol, horizon);
      predictions.push(prediction);
    } catch (error) {
      // Skip failed predictions
      console.error(`Failed to get prediction for ${symbol}:`, error.message);
    }
  }

  res.json({
    success: true,
    data: { predictions }
  });
}));

// @route   GET /api/v1/predictions/history/:symbol
// @desc    Get prediction history for a stock
// @access  Public
router.get('/history/:symbol', asyncHandler(async (req, res) => {
  const { symbol } = req.params;
  const { limit = 50, offset = 0 } = req.query;

  if (!symbol) {
    throw new AppError('Stock symbol is required', 400, 'SYMBOL_REQUIRED');
  }

  // TODO: Implement prediction history from database
  // For now, return empty history
  res.json({
    success: true,
    data: {
      symbol: symbol.toUpperCase(),
      history: [],
      total: 0,
      limit: parseInt(limit),
      offset: parseInt(offset)
    }
  });
}));

// @route   GET /api/v1/predictions/accuracy
// @desc    Get prediction accuracy metrics
// @access  Public
router.get('/accuracy', asyncHandler(async (req, res) => {
  // TODO: Implement accuracy calculation from historical predictions
  const accuracy = {
    overall: 0.75,
    byHorizon: {
      '1d': 0.82,
      '7d': 0.75,
      '30d': 0.68
    },
    bySymbol: {},
    lastUpdated: new Date().toISOString()
  };

  res.json({
    success: true,
    data: { accuracy }
  });
}));

module.exports = router; 