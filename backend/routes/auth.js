const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const { auth, requirePlan } = require('../middleware/auth');
const { asyncHandler, AppError } = require('../middleware/errorHandler');
const User = require('../models/User');
const { validateRegistration, validateLogin } = require('../utils/validation');

const router = express.Router();

/**
 * Helper: safe find by email with fallback
 */
async function safeFindByEmail(email) {
  if (mongoose.connection.readyState === 1) {
    return await User.findOne({ email: email.toLowerCase() });
  }
  return await User.findByEmail(email);
}

/**
 * Helper: safe find by id with fallback
 */
async function safeFindById(id) {
  if (mongoose.connection.readyState === 1) {
    return await User.findById(id);
  }
  return await User.findById(id); // model has its own fallback
}

/**
 * Helper: safe save
 */
async function safeSave(user) {
  return await user.save(); // model handles fallback internally
}

// @route   POST /api/v1/auth/register
router.post('/register', asyncHandler(async (req, res) => {
  const { error } = validateRegistration(req.body);
  if (error) throw new AppError(error.details[0].message, 400, 'VALIDATION_ERROR');

  const { email, password, firstName, lastName } = req.body;

  const existingUser = await safeFindByEmail(email);
  if (existingUser) throw new AppError('User with this email already exists', 400, 'USER_EXISTS');

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const user = new User({ email, password: hashedPassword, firstName, lastName });
  await safeSave(user);

  const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

  res.status(201).json({
    success: true,
    message: 'User registered successfully',
    data: {
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        fullName: user.fullName
      },
      token
    }
  });
}));

// @route   POST /api/v1/auth/login
router.post('/login', asyncHandler(async (req, res) => {
  const { error } = validateLogin(req.body);
  if (error) throw new AppError(error.details[0].message, 400, 'VALIDATION_ERROR');

  const { email, password } = req.body;

  const user = await safeFindByEmail(email);
  if (!user) throw new AppError('Invalid credentials', 401, 'INVALID_CREDENTIALS');

  if (user.isLocked) throw new AppError('Account is temporarily locked', 401, 'ACCOUNT_LOCKED');
  if (!user.isActive) throw new AppError('Account is inactive', 401, 'ACCOUNT_INACTIVE');

  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    await user.incLoginAttempts();
    throw new AppError('Invalid credentials', 401, 'INVALID_CREDENTIALS');
  }

  await user.resetLoginAttempts();

  const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

  res.json({
    success: true,
    message: 'Login successful',
    data: {
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        fullName: user.fullName,
        subscription: user.subscription
      },
      token
    }
  });
}));

// @route   POST /api/v1/auth/logout
router.post('/logout', auth, asyncHandler(async (req, res) => {
  res.json({ success: true, message: 'Logout successful' });
}));

// @route   POST /api/v1/auth/refresh
router.post('/refresh', auth, asyncHandler(async (req, res) => {
  const token = jwt.sign({ userId: req.user._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
  res.json({ success: true, message: 'Token refreshed successfully', data: { token } });
}));

// @route   GET /api/v1/auth/profile
router.get('/profile', auth, asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: {
      user: {
        id: req.user._id,
        email: req.user.email,
        firstName: req.user.firstName,
        lastName: req.user.lastName,
        fullName: req.user.fullName,
        isEmailVerified: req.user.isEmailVerified,
        lastLogin: req.user.lastLogin,
        preferences: req.user.preferences,
        subscription: req.user.subscription,
        createdAt: req.user.createdAt
      }
    }
  });
}));

// @route   PUT /api/v1/auth/profile
router.put('/profile', auth, asyncHandler(async (req, res) => {
  const { firstName, lastName, preferences } = req.body;

  if (firstName) req.user.firstName = firstName;
  if (lastName) req.user.lastName = lastName;
  if (preferences) req.user.preferences = { ...req.user.preferences, ...preferences };

  await safeSave(req.user);

  res.json({
    success: true,
    message: 'Profile updated successfully',
    data: {
      user: {
        id: req.user._id,
        email: req.user.email,
        firstName: req.user.firstName,
        lastName: req.user.lastName,
        fullName: req.user.fullName,
        preferences: req.user.preferences
      }
    }
  });
}));

// @route   POST /api/v1/auth/change-password
router.post('/change-password', auth, asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) throw new AppError('Current and new password required', 400, 'MISSING_PASSWORDS');
  if (newPassword.length < 6) throw new AppError('New password must be at least 6 characters long', 400, 'PASSWORD_TOO_SHORT');

  const isCurrentPasswordValid = await req.user.comparePassword(currentPassword);
  if (!isCurrentPasswordValid) throw new AppError('Current password is incorrect', 400, 'INVALID_CURRENT_PASSWORD');

  req.user.password = newPassword;
  await safeSave(req.user);

  res.json({ success: true, message: 'Password changed successfully' });
}));

// @route   POST /api/v1/auth/forgot-password
router.post('/forgot-password', asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!email) throw new AppError('Email is required', 400, 'EMAIL_REQUIRED');

  const user = await safeFindByEmail(email);
  if (!user) return res.json({ success: true, message: 'If account exists, a reset link has been sent' });

  const resetToken = jwt.sign({ userId: user._id }, process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET, { expiresIn: '1h' });
  user.passwordResetToken = resetToken;
  user.passwordResetExpires = Date.now() + 3600000;
  await safeSave(user);

  res.json({ success: true, message: 'If account exists, a reset link has been sent' });
}));

// @route   POST /api/v1/auth/reset-password
router.post('/reset-password', asyncHandler(async (req, res) => {
  const { token, newPassword } = req.body;
  if (!token || !newPassword) throw new AppError('Token and new password required', 400, 'MISSING_FIELDS');
  if (newPassword.length < 6) throw new AppError('New password must be at least 6 characters long', 400, 'PASSWORD_TOO_SHORT');

  try {
    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET);
    const user = await safeFindById(decoded.userId);
    if (!user || user.passwordResetToken !== token || user.passwordResetExpires < Date.now()) {
      throw new AppError('Invalid or expired reset token', 400, 'INVALID_RESET_TOKEN');
    }

    user.password = newPassword;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await safeSave(user);

    res.json({ success: true, message: 'Password reset successfully' });
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      throw new AppError('Invalid or expired reset token', 400, 'INVALID_RESET_TOKEN');
    }
    throw error;
  }
}));

module.exports = router;
