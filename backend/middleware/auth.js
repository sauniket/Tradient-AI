const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Simple in-memory offline user cache
// In production, use Redis or persistent store
global.offlineUsersCache = global.offlineUsersCache || {};

const auth = async (req, res, next) => {
  try {
    const authHeader = req.header('Authorization');
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: { code: 'TOKEN_MISSING', message: 'Access token is required' }
      });
    }

    const token = authHeader.substring(7);
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    let user;

    try {
      // Try fetching from MongoDB
      user = await User.findById(decoded.userId);
      if (user) {
        // Cache for offline fallback
        global.offlineUsersCache[decoded.userId] = {
          _id: user._id,
          name: user.name,
          email: user.email,
          subscription: user.subscription,
          isActive: user.isActive,
          isLocked: user.isLocked
        };
      }
    } catch (dbError) {
      console.warn('⚠️ DB unavailable — using offline cache for auth');
      user = global.offlineUsersCache[decoded.userId] || null;
    }

    if (!user) {
      return res.status(401).json({
        success: false,
        error: { code: 'USER_NOT_FOUND', message: 'User not found' }
      });
    }

    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        error: { code: 'USER_INACTIVE', message: 'User account is inactive' }
      });
    }

    if (user.isLocked) {
      return res.status(401).json({
        success: false,
        error: { code: 'ACCOUNT_LOCKED', message: 'Account is temporarily locked' }
      });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        error: { code: 'INVALID_TOKEN', message: 'Invalid access token' }
      });
    }

    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        error: { code: 'TOKEN_EXPIRED', message: 'Access token has expired' }
      });
    }

    console.error('Auth middleware error:', error);
    return res.status(500).json({
      success: false,
      error: { code: 'AUTH_ERROR', message: 'Authentication error' }
    });
  }
};

// Optional auth
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.header('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) return next();

    const token = authHeader.substring(7);
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    try {
      req.user = await User.findById(decoded.userId).select('-password');
    } catch {
      req.user = global.offlineUsersCache[decoded.userId] || null;
    }
    next();
  } catch {
    next();
  }
};

// Role check
const requireRole = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: { code: 'AUTHENTICATION_REQUIRED', message: 'Authentication required' }
      });
    }
    const userRole = req.user.subscription?.plan || 'free';
    if (!roles.includes(userRole)) {
      return res.status(403).json({
        success: false,
        error: { code: 'INSUFFICIENT_PERMISSIONS', message: 'Insufficient permissions for this action' }
      });
    }
    next();
  };
};

// Plan check
const requirePlan = (requiredPlan) => {
  const planHierarchy = { free: 0, basic: 1, premium: 2, enterprise: 3 };
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: { code: 'AUTHENTICATION_REQUIRED', message: 'Authentication required' }
      });
    }
    const userPlan = req.user.subscription?.plan || 'free';
    if (planHierarchy[userPlan] < planHierarchy[requiredPlan]) {
      return res.status(403).json({
        success: false,
        error: { code: 'SUBSCRIPTION_REQUIRED', message: `This feature requires ${requiredPlan} plan or higher` }
      });
    }
    next();
  };
};

module.exports = { auth, optionalAuth, requireRole, requirePlan };
