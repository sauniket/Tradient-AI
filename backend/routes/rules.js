const express = require('express');
const { asyncHandler, AppError } = require('../middleware/errorHandler');
const { validateTradingRule } = require('../utils/validation');
const TradingRule = require('../models/TradingRule');

const router = express.Router();

// @route   GET /api/v1/rules
// @desc    Get user's trading rules
// @access  Private
router.get('/', asyncHandler(async (req, res) => {
  const { symbol, type, isActive } = req.query;
  
  const rules = await TradingRule.findByUser(req.user._id, {
    symbol,
    type,
    isActive: isActive !== undefined ? isActive === 'true' : undefined
  });

  res.json({
    success: true,
    data: { rules }
  });
}));

// @route   POST /api/v1/rules
// @desc    Create a new trading rule
// @access  Private
router.post('/', asyncHandler(async (req, res) => {
  const { error } = validateTradingRule(req.body);
  if (error) {
    throw new AppError(error.details[0].message, 400, 'VALIDATION_ERROR');
  }

  const ruleData = {
    ...req.body,
    userId: req.user._id
  };

  const rule = new TradingRule(ruleData);
  await rule.save();

  res.status(201).json({
    success: true,
    message: 'Trading rule created successfully',
    data: { rule }
  });
}));

// @route   PUT /api/v1/rules/:ruleId
// @desc    Update a trading rule
// @access  Private
router.put('/:ruleId', asyncHandler(async (req, res) => {
  const { ruleId } = req.params;

  const rule = await TradingRule.findOne({
    _id: ruleId,
    userId: req.user._id
  });

  if (!rule) {
    throw new AppError('Trading rule not found', 404, 'RULE_NOT_FOUND');
  }

  // Update allowed fields
  const allowedUpdates = [
    'name', 'description', 'threshold', 'secondaryThreshold',
    'timeframe', 'action', 'quantity', 'autoTrade', 'isActive',
    'maxTriggers', 'cooldownPeriod', 'priority', 'notifications', 'tags'
  ];

  allowedUpdates.forEach(field => {
    if (req.body[field] !== undefined) {
      rule[field] = req.body[field];
    }
  });

  await rule.save();

  res.json({
    success: true,
    message: 'Trading rule updated successfully',
    data: { rule }
  });
}));

// @route   DELETE /api/v1/rules/:ruleId
// @desc    Delete a trading rule
// @access  Private
router.delete('/:ruleId', asyncHandler(async (req, res) => {
  const { ruleId } = req.params;

  const rule = await TradingRule.findOneAndDelete({
    _id: ruleId,
    userId: req.user._id
  });

  if (!rule) {
    throw new AppError('Trading rule not found', 404, 'RULE_NOT_FOUND');
  }

  res.json({
    success: true,
    message: 'Trading rule deleted successfully'
  });
}));

// @route   GET /api/v1/rules/:ruleId/status
// @desc    Get rule status and trigger information
// @access  Private
router.get('/:ruleId/status', asyncHandler(async (req, res) => {
  const { ruleId } = req.params;

  const rule = await TradingRule.findOne({
    _id: ruleId,
    userId: req.user._id
  });

  if (!rule) {
    throw new AppError('Trading rule not found', 404, 'RULE_NOT_FOUND');
  }

  const status = {
    id: rule._id,
    name: rule.name,
    symbol: rule.symbol,
    type: rule.type,
    status: rule.status,
    isActive: rule.isActive,
    triggerCount: rule.triggerCount,
    maxTriggers: rule.maxTriggers,
    lastTriggered: rule.lastTriggered,
    nextTriggerTime: rule.nextTriggerTime,
    cooldownPeriod: rule.cooldownPeriod
  };

  res.json({
    success: true,
    data: { status }
  });
}));

// @route   POST /api/v1/rules/:ruleId/toggle
// @desc    Toggle rule active status
// @access  Private
router.post('/:ruleId/toggle', asyncHandler(async (req, res) => {
  const { ruleId } = req.params;

  const rule = await TradingRule.findOne({
    _id: ruleId,
    userId: req.user._id
  });

  if (!rule) {
    throw new AppError('Trading rule not found', 404, 'RULE_NOT_FOUND');
  }

  rule.isActive = !rule.isActive;
  await rule.save();

  res.json({
    success: true,
    message: `Rule ${rule.isActive ? 'activated' : 'deactivated'} successfully`,
    data: { 
      ruleId: rule._id,
      isActive: rule.isActive 
    }
  });
}));

// @route   POST /api/v1/rules/:ruleId/reset
// @desc    Reset rule trigger count
// @access  Private
router.post('/:ruleId/reset', asyncHandler(async (req, res) => {
  const { ruleId } = req.params;

  const rule = await TradingRule.findOne({
    _id: ruleId,
    userId: req.user._id
  });

  if (!rule) {
    throw new AppError('Trading rule not found', 404, 'RULE_NOT_FOUND');
  }

  await rule.resetTriggers();

  res.json({
    success: true,
    message: 'Rule triggers reset successfully',
    data: { 
      ruleId: rule._id,
      triggerCount: 0,
      lastTriggered: null
    }
  });
}));

// @route   POST /api/v1/rules/:ruleId/duplicate
// @desc    Duplicate a trading rule
// @access  Private
router.post('/:ruleId/duplicate', asyncHandler(async (req, res) => {
  const { ruleId } = req.params;
  const { name } = req.body;

  const originalRule = await TradingRule.findOne({
    _id: ruleId,
    userId: req.user._id
  });

  if (!originalRule) {
    throw new AppError('Trading rule not found', 404, 'RULE_NOT_FOUND');
  }

  const duplicatedRule = await originalRule.duplicate(name);

  res.status(201).json({
    success: true,
    message: 'Trading rule duplicated successfully',
    data: { rule: duplicatedRule }
  });
}));

// @route   GET /api/v1/rules/stats
// @desc    Get trading rules statistics
// @access  Private
router.get('/stats', asyncHandler(async (req, res) => {
  const stats = await TradingRule.getStats(req.user._id);

  res.json({
    success: true,
    data: { stats: stats[0] || {} }
  });
}));

module.exports = router; 