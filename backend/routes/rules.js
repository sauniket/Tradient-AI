const express = require('express');
const mongoose = require('mongoose');
const { asyncHandler, AppError } = require('../middleware/errorHandler');
const { validateTradingRule } = require('../utils/validation');
const TradingRule = require('../models/TradingRule');
const User = require('../models/User');

const router = express.Router();

// Helper: get offline rules from user
async function getOfflineRules(userId) {
  const user = await User.findById(userId);
  return user?.preferences?.tradingRules || [];
}

// Helper: save offline rules to user
async function saveOfflineRules(userId, rules) {
  const user = await User.findById(userId);
  if (!user.preferences) user.preferences = {};
  user.preferences.tradingRules = rules;
  await user.save();
}

// ✅ GET rules
router.get('/', asyncHandler(async (req, res) => {
  const { symbol, type, isActive } = req.query;

  let rules;
  if (TradingRule && mongoose.connection.readyState === 1) {
    rules = await TradingRule.findByUser(req.user._id, {
      symbol,
      type,
      isActive: isActive !== undefined ? isActive === 'true' : undefined
    });
  } else {
    rules = await getOfflineRules(req.user._id);
    if (symbol) rules = rules.filter(r => r.symbol === symbol);
    if (type) rules = rules.filter(r => r.type === type);
    if (isActive !== undefined) rules = rules.filter(r => r.isActive === (isActive === 'true'));
  }

  res.json({ success: true, data: { rules } });
}));

// ✅ Create rule
router.post('/', asyncHandler(async (req, res) => {
  const { error } = validateTradingRule(req.body);
  if (error) throw new AppError(error.details[0].message, 400, 'VALIDATION_ERROR');

  const ruleData = { ...req.body, userId: req.user._id };
  let rule;

  if (TradingRule && mongoose.connection.readyState === 1) {
    rule = new TradingRule(ruleData);
    await rule.save();
  } else {
    const rules = await getOfflineRules(req.user._id);
    rule = { ...ruleData, _id: new mongoose.Types.ObjectId(), createdAt: new Date(), updatedAt: new Date() };
    rules.push(rule);
    await saveOfflineRules(req.user._id, rules);
  }

  res.status(201).json({ success: true, message: 'Trading rule created successfully', data: { rule } });
}));

// ✅ Update rule
router.put('/:ruleId', asyncHandler(async (req, res) => {
  const { ruleId } = req.params;
  let rule;

  if (TradingRule && mongoose.connection.readyState === 1) {
    rule = await TradingRule.findOne({ _id: ruleId, userId: req.user._id });
    if (!rule) throw new AppError('Trading rule not found', 404, 'RULE_NOT_FOUND');
    const allowedUpdates = [
      'name', 'description', 'threshold', 'secondaryThreshold',
      'timeframe', 'action', 'quantity', 'autoTrade', 'isActive',
      'maxTriggers', 'cooldownPeriod', 'priority', 'notifications', 'tags'
    ];
    allowedUpdates.forEach(field => {
      if (req.body[field] !== undefined) rule[field] = req.body[field];
    });
    await rule.save();
  } else {
    const rules = await getOfflineRules(req.user._id);
    const idx = rules.findIndex(r => r._id.toString() === ruleId);
    if (idx === -1) throw new AppError('Trading rule not found', 404, 'RULE_NOT_FOUND');
    rules[idx] = { ...rules[idx], ...req.body, updatedAt: new Date() };
    rule = rules[idx];
    await saveOfflineRules(req.user._id, rules);
  }

  res.json({ success: true, message: 'Trading rule updated successfully', data: { rule } });
}));

// ✅ Delete rule
router.delete('/:ruleId', asyncHandler(async (req, res) => {
  const { ruleId } = req.params;

  if (TradingRule && mongoose.connection.readyState === 1) {
    const rule = await TradingRule.findOneAndDelete({ _id: ruleId, userId: req.user._id });
    if (!rule) throw new AppError('Trading rule not found', 404, 'RULE_NOT_FOUND');
  } else {
    let rules = await getOfflineRules(req.user._id);
    const initialLen = rules.length;
    rules = rules.filter(r => r._id.toString() !== ruleId);
    if (rules.length === initialLen) throw new AppError('Trading rule not found', 404, 'RULE_NOT_FOUND');
    await saveOfflineRules(req.user._id, rules);
  }

  res.json({ success: true, message: 'Trading rule deleted successfully' });
}));

// ✅ Rule status
router.get('/:ruleId/status', asyncHandler(async (req, res) => {
  const { ruleId } = req.params;
  let rule;

  if (TradingRule && mongoose.connection.readyState === 1) {
    rule = await TradingRule.findOne({ _id: ruleId, userId: req.user._id });
  } else {
    const rules = await getOfflineRules(req.user._id);
    rule = rules.find(r => r._id.toString() === ruleId);
  }

  if (!rule) throw new AppError('Trading rule not found', 404, 'RULE_NOT_FOUND');

  const status = {
    id: rule._id,
    name: rule.name,
    symbol: rule.symbol,
    type: rule.type,
    status: rule.status || 'inactive',
    isActive: rule.isActive,
    triggerCount: rule.triggerCount || 0,
    maxTriggers: rule.maxTriggers,
    lastTriggered: rule.lastTriggered || null,
    nextTriggerTime: rule.nextTriggerTime || null,
    cooldownPeriod: rule.cooldownPeriod
  };

  res.json({ success: true, data: { status } });
}));

// ✅ Toggle rule
router.post('/:ruleId/toggle', asyncHandler(async (req, res) => {
  const { ruleId } = req.params;
  let rule;

  if (TradingRule && mongoose.connection.readyState === 1) {
    rule = await TradingRule.findOne({ _id: ruleId, userId: req.user._id });
    if (!rule) throw new AppError('Trading rule not found', 404, 'RULE_NOT_FOUND');
    rule.isActive = !rule.isActive;
    await rule.save();
  } else {
    const rules = await getOfflineRules(req.user._id);
    const idx = rules.findIndex(r => r._id.toString() === ruleId);
    if (idx === -1) throw new AppError('Trading rule not found', 404, 'RULE_NOT_FOUND');
    rules[idx].isActive = !rules[idx].isActive;
    rules[idx].updatedAt = new Date();
    rule = rules[idx];
    await saveOfflineRules(req.user._id, rules);
  }

  res.json({ success: true, message: `Rule ${rule.isActive ? 'activated' : 'deactivated'} successfully`, data: { ruleId: rule._id, isActive: rule.isActive } });
}));

// ✅ Reset triggers
router.post('/:ruleId/reset', asyncHandler(async (req, res) => {
  const { ruleId } = req.params;
  let rule;

  if (TradingRule && mongoose.connection.readyState === 1) {
    rule = await TradingRule.findOne({ _id: ruleId, userId: req.user._id });
    if (!rule) throw new AppError('Trading rule not found', 404, 'RULE_NOT_FOUND');
    await rule.resetTriggers();
  } else {
    const rules = await getOfflineRules(req.user._id);
    const idx = rules.findIndex(r => r._id.toString() === ruleId);
    if (idx === -1) throw new AppError('Trading rule not found', 404, 'RULE_NOT_FOUND');
    rules[idx].triggerCount = 0;
    rules[idx].lastTriggered = null;
    rules[idx].updatedAt = new Date();
    rule = rules[idx];
    await saveOfflineRules(req.user._id, rules);
  }

  res.json({ success: true, message: 'Rule triggers reset successfully', data: { ruleId: rule._id, triggerCount: 0, lastTriggered: null } });
}));

// ✅ Duplicate rule
router.post('/:ruleId/duplicate', asyncHandler(async (req, res) => {
  const { ruleId } = req.params;
  const { name } = req.body;
  let duplicatedRule;

  if (TradingRule && mongoose.connection.readyState === 1) {
    const originalRule = await TradingRule.findOne({ _id: ruleId, userId: req.user._id });
    if (!originalRule) throw new AppError('Trading rule not found', 404, 'RULE_NOT_FOUND');
    duplicatedRule = await originalRule.duplicate(name);
  } else {
    const rules = await getOfflineRules(req.user._id);
    const originalRule = rules.find(r => r._id.toString() === ruleId);
    if (!originalRule) throw new AppError('Trading rule not found', 404, 'RULE_NOT_FOUND');
    duplicatedRule = { ...originalRule, _id: new mongoose.Types.ObjectId(), name: name || `${originalRule.name} (Copy)`, createdAt: new Date(), updatedAt: new Date() };
    rules.push(duplicatedRule);
    await saveOfflineRules(req.user._id, rules);
  }

  res.status(201).json({ success: true, message: 'Trading rule duplicated successfully', data: { rule: duplicatedRule } });
}));

// ✅ Stats
router.get('/stats', asyncHandler(async (req, res) => {
  let stats = {};
  if (TradingRule && mongoose.connection.readyState === 1) {
    const dbStats = await TradingRule.getStats(req.user._id);
    stats = dbStats[0] || {};
  } else {
    const rules = await getOfflineRules(req.user._id);
    stats = {
      totalRules: rules.length,
      activeRules: rules.filter(r => r.isActive).length,
      inactiveRules: rules.filter(r => !r.isActive).length
    };
  }

  res.json({ success: true, data: { stats } });
}));

module.exports = router;
