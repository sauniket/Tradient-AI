const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  const isProd = process.env.NODE_ENV === 'production';

  // Log error (full details in dev, summary in prod)
  console.error('Error Log:', {
    message: err.message,
    ...(isProd ? {} : { stack: err.stack }),
    url: req.originalUrl,
    method: req.method,
    ip: req.ip,
    userAgent: req.get('User-Agent')
  });

  // Handle Mongoose bad ObjectId
  if (err.name === 'CastError') {
    return res.status(404).json({
      success: false,
      error: {
        code: 'INVALID_ID',
        message: 'Resource not found',
        details: { field: err.path, value: err.value }
      }
    });
  }

  // Handle Mongoose duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    const value = err.keyValue[field];
    return res.status(400).json({
      success: false,
      error: {
        code: 'DUPLICATE_FIELD',
        message: `${field} already exists with value: ${value}`,
        details: { field, value }
      }
    });
  }

  // Handle Mongoose validation errors
  if (err.name === 'ValidationError') {
    const details = {};
    Object.keys(err.errors).forEach(k => {
      details[k] = err.errors[k].message;
    });
    return res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Validation failed',
        details
      }
    });
  }

  // Handle JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      success: false,
      error: { code: 'INVALID_TOKEN', message: 'Invalid token' }
    });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      error: { code: 'TOKEN_EXPIRED', message: 'Token has expired' }
    });
  }

  // Handle SyntaxError (malformed JSON)
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      error: { code: 'INVALID_JSON', message: 'Malformed JSON in request body' }
    });
  }

  // Handle large payloads
  if (err.type === 'entity.too.large') {
    return res.status(413).json({
      success: false,
      error: { code: 'PAYLOAD_TOO_LARGE', message: 'Request payload too large' }
    });
  }

  // Handle network errors
  if (err.code === 'ECONNREFUSED') {
    return res.status(503).json({
      success: false,
      error: { code: 'OFFLINE_MODE', message: 'Service unavailable — running in offline mode' }
    });
  }

  if (err.code === 'ETIMEDOUT') {
    return res.status(408).json({
      success: false,
      error: { code: 'REQUEST_TIMEOUT', message: 'Request timeout' }
    });
  }

  // Handle custom operational errors
  if (err.isOperational) {
    return res.status(err.statusCode || 500).json({
      success: false,
      error: { code: err.code || 'OPERATIONAL_ERROR', message: err.message }
    });
  }

  // Default internal server error
  res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: isProd ? 'Something went wrong' : err.message
    }
  });
};

// Custom error class
class AppError extends Error {
  constructor(message, statusCode, code = 'OPERATIONAL_ERROR') {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

// Async wrapper
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = { errorHandler, AppError, asyncHandler };
