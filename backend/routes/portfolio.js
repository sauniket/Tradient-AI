const express = require('express');
const { asyncHandler, AppError } = require('../middleware/errorHandler');
const { validatePortfolioStock } = require('../utils/validation');
const Portfolio = require('../models/Portfolio');
const { getStockQuote } = require('../services/stockAPI');

const router = express.Router();

// @route   GET /api/v1/portfolio
// @desc    Get user's portfolio
// @access  Private
router.get('/', asyncHandler(async (req, res) => {
  let portfolio = await Portfolio.findByUserId(req.user._id);
  
  if (!portfolio) {
    // Create portfolio if it doesn't exist
    portfolio = new Portfolio({
      userId: req.user._id,
      stocks: []
    });
    await portfolio.save();
  }

  // Update stock prices if portfolio has stocks
  if (portfolio.stocks.length > 0) {
    const symbols = portfolio.stocks.map(stock => stock.symbol);
    const priceUpdates = {};
    
    try {
      // Get current prices for all stocks
      for (const symbol of symbols) {
        const quote = await getStockQuote(symbol);
        if (quote && quote.price) {
          priceUpdates[symbol] = quote.price;
        }
      }
      
      // Update portfolio with current prices
      if (Object.keys(priceUpdates).length > 0) {
        await portfolio.updateStockPrices(priceUpdates);
      }
    } catch (error) {
      console.error('Error updating stock prices:', error);
      // Continue without price updates
    }
  }

  res.json({
    success: true,
    data: {
      portfolio: {
        totalValue: portfolio.totalValue,
        totalCost: portfolio.totalCost,
        totalPnL: portfolio.totalPnL,
        totalPnLPercentage: portfolio.totalPnLPercentage,
        currency: portfolio.currency,
        lastUpdated: portfolio.lastUpdated,
        stocks: portfolio.stocks.map(stock => ({
          symbol: stock.symbol,
          quantity: stock.quantity,
          buyPrice: stock.buyPrice,
          currentPrice: stock.currentPrice,
          currentValue: stock.currentValue,
          totalCost: stock.totalCost,
          pnL: stock.pnL,
          pnLPercentage: stock.pnLPercentage,
          buyDate: stock.buyDate,
          lastUpdated: stock.lastUpdated,
          notes: stock.notes,
          tags: stock.tags
        }))
      }
    }
  });
}));

// @route   POST /api/v1/portfolio/stocks
// @desc    Add stock to portfolio
// @access  Private
router.post('/stocks', asyncHandler(async (req, res) => {
  const { error } = validatePortfolioStock(req.body);
  if (error) {
    throw new AppError(error.details[0].message, 400, 'VALIDATION_ERROR');
  }

  const { symbol, quantity, buyPrice, buyDate, notes, tags } = req.body;

  let portfolio = await Portfolio.findByUserId(req.user._id);
  
  if (!portfolio) {
    portfolio = new Portfolio({
      userId: req.user._id,
      stocks: []
    });
  }

  // Add stock to portfolio
  await portfolio.addStock(symbol, quantity, buyPrice, buyDate, notes);

  // Add tags if provided
  if (tags && tags.length > 0) {
    const stock = portfolio.stocks.find(s => s.symbol === symbol.toUpperCase());
    if (stock) {
      stock.tags = [...new Set([...stock.tags, ...tags])]; // Remove duplicates
      await portfolio.save();
    }
  }

  res.status(201).json({
    success: true,
    message: 'Stock added to portfolio successfully',
    data: {
      stock: {
        symbol: symbol.toUpperCase(),
        quantity,
        buyPrice,
        buyDate: buyDate || new Date(),
        notes,
        tags
      }
    }
  });
}));

// @route   PUT /api/v1/portfolio/stocks/:symbol
// @desc    Update stock in portfolio
// @access  Private
router.put('/stocks/:symbol', asyncHandler(async (req, res) => {
  const { symbol } = req.params;
  const { quantity, buyPrice, notes, tags } = req.body;

  const portfolio = await Portfolio.findByUserId(req.user._id);
  if (!portfolio) {
    throw new AppError('Portfolio not found', 404, 'PORTFOLIO_NOT_FOUND');
  }

  const stock = portfolio.stocks.find(s => s.symbol === symbol.toUpperCase());
  if (!stock) {
    throw new AppError('Stock not found in portfolio', 404, 'STOCK_NOT_FOUND');
  }

  // Update stock fields
  if (quantity !== undefined) stock.quantity = quantity;
  if (buyPrice !== undefined) stock.buyPrice = buyPrice;
  if (notes !== undefined) stock.notes = notes;
  if (tags !== undefined) stock.tags = tags;

  await portfolio.save();

  res.json({
    success: true,
    message: 'Stock updated successfully',
    data: {
      stock: {
        symbol: stock.symbol,
        quantity: stock.quantity,
        buyPrice: stock.buyPrice,
        currentPrice: stock.currentPrice,
        currentValue: stock.currentValue,
        totalCost: stock.totalCost,
        pnL: stock.pnL,
        pnLPercentage: stock.pnLPercentage,
        notes: stock.notes,
        tags: stock.tags
      }
    }
  });
}));

// @route   DELETE /api/v1/portfolio/stocks/:symbol
// @desc    Remove stock from portfolio
// @access  Private
router.delete('/stocks/:symbol', asyncHandler(async (req, res) => {
  const { symbol } = req.params;
  const { quantity } = req.query; // Optional: remove specific quantity

  const portfolio = await Portfolio.findByUserId(req.user._id);
  if (!portfolio) {
    throw new AppError('Portfolio not found', 404, 'PORTFOLIO_NOT_FOUND');
  }

  const stock = portfolio.stocks.find(s => s.symbol === symbol.toUpperCase());
  if (!stock) {
    throw new AppError('Stock not found in portfolio', 404, 'STOCK_NOT_FOUND');
  }

  const removeQuantity = quantity ? parseInt(quantity) : stock.quantity;
  
  if (removeQuantity > stock.quantity) {
    throw new AppError('Cannot remove more shares than owned', 400, 'INSUFFICIENT_QUANTITY');
  }

  await portfolio.removeStock(symbol, removeQuantity);

  res.json({
    success: true,
    message: `Removed ${removeQuantity} shares of ${symbol.toUpperCase()} from portfolio`
  });
}));

// @route   GET /api/v1/portfolio/performance
// @desc    Get portfolio performance metrics
// @access  Private
router.get('/performance', asyncHandler(async (req, res) => {
  const portfolio = await Portfolio.findByUserId(req.user._id);
  if (!portfolio) {
    throw new AppError('Portfolio not found', 404, 'PORTFOLIO_NOT_FOUND');
  }

  // Calculate performance metrics
  const performance = {
    totalValue: portfolio.totalValue,
    totalCost: portfolio.totalCost,
    totalPnL: portfolio.totalPnL,
    totalPnLPercentage: portfolio.totalPnLPercentage,
    performance: portfolio.performance,
    bestPerformer: null,
    worstPerformer: null,
    topHoldings: []
  };

  if (portfolio.stocks.length > 0) {
    // Find best and worst performers
    const stocksWithPnL = portfolio.stocks
      .filter(stock => stock.totalCost > 0)
      .sort((a, b) => b.pnLPercentage - a.pnLPercentage);

    if (stocksWithPnL.length > 0) {
      performance.bestPerformer = {
        symbol: stocksWithPnL[0].symbol,
        pnLPercentage: stocksWithPnL[0].pnLPercentage,
        pnL: stocksWithPnL[0].pnL
      };

      performance.worstPerformer = {
        symbol: stocksWithPnL[stocksWithPnL.length - 1].symbol,
        pnLPercentage: stocksWithPnL[stocksWithPnL.length - 1].pnLPercentage,
        pnL: stocksWithPnL[stocksWithPnL.length - 1].pnL
      };
    }

    // Top holdings by value
    performance.topHoldings = portfolio.stocks
      .sort((a, b) => b.currentValue - a.currentValue)
      .slice(0, 5)
      .map(stock => ({
        symbol: stock.symbol,
        currentValue: stock.currentValue,
        percentage: (stock.currentValue / portfolio.totalValue) * 100
      }));
  }

  res.json({
    success: true,
    data: { performance }
  });
}));

// @route   GET /api/v1/portfolio/history
// @desc    Get portfolio transaction history
// @access  Private
router.get('/history', asyncHandler(async (req, res) => {
  const { limit = 50, offset = 0 } = req.query;

  // TODO: Implement transaction history model and logic
  // For now, return empty history
  res.json({
    success: true,
    data: {
      history: [],
      total: 0,
      limit: parseInt(limit),
      offset: parseInt(offset)
    }
  });
}));

module.exports = router; 