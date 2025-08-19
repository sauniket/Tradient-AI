const express = require('express');
const mongoose = require('mongoose');
const { asyncHandler, AppError } = require('../middleware/errorHandler');
const { validatePortfolioStock } = require('../utils/validation');
const Portfolio = require('../models/Portfolio');
const User = require('../models/User');
const { getStockQuote } = require('../services/stockAPI');

const router = express.Router();
const dbOn = () => mongoose.connection.readyState === 1;

// Helper: Get portfolio online/offline
async function getPortfolio(userId) {
  if (Portfolio && dbOn()) {
    return await Portfolio.findByUserId(userId);
  }
  const user = await User.findById(userId);
  return user?.preferences?.portfolio || { stocks: [], totalValue: 0, totalCost: 0 };
}

// ✅ GET portfolio
router.get('/', asyncHandler(async (req, res) => {
  let portfolio = await getPortfolio(req.user._id);

  if (!portfolio || portfolio.stocks.length === 0) {
    portfolio = { stocks: [], totalValue: 0, totalCost: 0 };
  } else if (Portfolio && dbOn()) {
    // Update stock prices online only
    const priceUpdates = {};
    for (const { symbol } of portfolio.stocks) {
      const quote = await getStockQuote(symbol);
      if (quote?.price) priceUpdates[symbol] = quote.price;
    }
    if (Object.keys(priceUpdates).length) {
      await portfolio.updateStockPrices(priceUpdates);
    }
  }

  res.json({ success: true, data: { portfolio } });
}));

// ✅ Add stock
router.post('/stocks', asyncHandler(async (req, res) => {
  const { error } = validatePortfolioStock(req.body);
  if (error) throw new AppError(error.details[0].message, 400);

  const { symbol, quantity, buyPrice, buyDate, notes, tags } = req.body;

  if (Portfolio && dbOn()) {
    let portfolio = await Portfolio.findByUserId(req.user._id) || new Portfolio({ userId: req.user._id, stocks: [] });
    await portfolio.addStock(symbol, quantity, buyPrice, buyDate, notes);
    if (tags?.length) {
      const stock = portfolio.stocks.find(s => s.symbol === symbol.toUpperCase());
      if (stock) stock.tags = [...new Set([...stock.tags, ...tags])];
      await portfolio.save();
    }
  } else {
    const user = await User.findById(req.user._id);
    user.preferences.portfolio = user.preferences.portfolio || { stocks: [] };
    user.preferences.portfolio.stocks.push({ symbol, quantity, buyPrice, buyDate, notes, tags: tags || [] });
    await user.save();
  }

  res.status(201).json({ success: true, message: 'Stock added', data: { symbol, quantity } });
}));

// ✅ Update stock
router.put('/stocks/:symbol', asyncHandler(async (req, res) => {
  const { symbol } = req.params;

  if (Portfolio && dbOn()) {
    const portfolio = await Portfolio.findByUserId(req.user._id);
    if (!portfolio) throw new AppError('Portfolio not found', 404);
    const stock = portfolio.stocks.find(s => s.symbol === symbol.toUpperCase());
    if (!stock) throw new AppError('Stock not found', 404);
    Object.assign(stock, req.body);
    await portfolio.save();
  } else {
    const user = await User.findById(req.user._id);
    const stock = user.preferences?.portfolio?.stocks?.find(s => s.symbol === symbol.toUpperCase());
    if (!stock) throw new AppError('Stock not found', 404);
    Object.assign(stock, req.body);
    await user.save();
  }

  res.json({ success: true, message: 'Stock updated' });
}));

// ✅ Delete stock
router.delete('/stocks/:symbol', asyncHandler(async (req, res) => {
  const { symbol } = req.params;
  const qty = req.query.quantity ? parseInt(req.query.quantity) : null;

  if (Portfolio && dbOn()) {
    const portfolio = await Portfolio.findByUserId(req.user._id);
    if (!portfolio) throw new AppError('Portfolio not found', 404);
    await portfolio.removeStock(symbol, qty || undefined);
  } else {
    const user = await User.findById(req.user._id);
    user.preferences.portfolio.stocks =
      user.preferences.portfolio.stocks.filter(s => s.symbol !== symbol.toUpperCase());
    await user.save();
  }

  res.json({ success: true, message: 'Stock removed' });
}));

module.exports = router;
