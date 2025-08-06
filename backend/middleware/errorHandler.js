const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log error
  console.error('Error:', {
    message: err.message,
    stack: err.stack,
    url: req.originalUrl,
    method: req.method,
    ip: req.ip,
    userAgent: req.get('User-Agent')
  });

  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    const message = 'Resource not found';
    error = {
      success: false,
      error: {
        code: 'INVALID_ID',
        message,
        details: {
          field: err.path,
          value: err.value
        }
      }
    };
    return res.status(404).json(error);
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    const value = err.keyValue[field];
    const message = `${field} already exists with value: ${value}`;
    error = {
      success: false,
      error: {
        code: 'DUPLICATE_FIELD',
        message,
        details: {
          field,
          value
        }
      }
    };
    return res.status(400).json(error);
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const message = 'Validation failed';
    const details = {};
    
    Object.keys(err.errors).forEach(key => {
      details[key] = err.errors[key].message;
    });
    
    error = {
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message,
        details
      }
    };
    return res.status(400).json(error);
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    error = {
      success: false,
      error: {
        code: 'INVALID_TOKEN',
        message: 'Invalid token'
      }
    };
    return res.status(401).json(error);
  }

  if (err.name === 'TokenExpiredError') {
    error = {
      success: false,
      error: {
        code: 'TOKEN_EXPIRED',
        message: 'Token has expired'
      }
    };
    return res.status(401).json(error);
  }

  // Rate limit errors
  if (err.type === 'entity.too.large') {
    error = {
      success: false,
      error: {
        code: 'PAYLOAD_TOO_LARGE',
        message: 'Request payload too large'
      }
    };
    return res.status(413).json(error);
  }

  // Network errors
  if (err.code === 'ECONNREFUSED') {
    error = {
      success: false,
      error: {
        code: 'SERVICE_UNAVAILABLE',
        message: 'External service is unavailable'
      }
    };
    return res.status(503).json(error);
  }

  if (err.code === 'ETIMEDOUT') {
    error = {
      success: false,
      error: {
        code: 'REQUEST_TIMEOUT',
        message: 'Request timeout'
      }
    };
    return res.status(408).json(error);
  }

  // Custom API errors
  if (err.isOperational) {
    return res.status(err.statusCode || 500).json({
      success: false,
      error: {
        code: err.code || 'OPERATIONAL_ERROR',
        message: err.message
      }
    });
  }

  // Default error
  res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: process.env.NODE_ENV === 'production' 
        ? 'Something went wrong' 
        : err.message
    }
  });
};

// Custom error class for operational errors
class AppError extends Error {
  constructor(message, statusCode, code = 'OPERATIONAL_ERROR') {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

// Async error wrapper
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = {
  errorHandler,
  AppError,
  asyncHandler
}; 