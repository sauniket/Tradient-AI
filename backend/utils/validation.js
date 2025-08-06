const Joi = require('joi');

// Registration validation schema
const validateRegistration = (data) => {
  const schema = Joi.object({
    email: Joi.string()
      .email()
      .required()
      .messages({
        'string.email': 'Please provide a valid email address',
        'any.required': 'Email is required'
      }),
    password: Joi.string()
      .min(6)
      .required()
      .messages({
        'string.min': 'Password must be at least 6 characters long',
        'any.required': 'Password is required'
      }),
    firstName: Joi.string()
      .min(2)
      .max(50)
      .required()
      .messages({
        'string.min': 'First name must be at least 2 characters long',
        'string.max': 'First name cannot exceed 50 characters',
        'any.required': 'First name is required'
      }),
    lastName: Joi.string()
      .min(2)
      .max(50)
      .required()
      .messages({
        'string.min': 'Last name must be at least 2 characters long',
        'string.max': 'Last name cannot exceed 50 characters',
        'any.required': 'Last name is required'
      })
  });

  return schema.validate(data);
};

// Login validation schema
const validateLogin = (data) => {
  const schema = Joi.object({
    email: Joi.string()
      .email()
      .required()
      .messages({
        'string.email': 'Please provide a valid email address',
        'any.required': 'Email is required'
      }),
    password: Joi.string()
      .required()
      .messages({
        'any.required': 'Password is required'
      })
  });

  return schema.validate(data);
};

// Portfolio stock validation schema
const validatePortfolioStock = (data) => {
  const schema = Joi.object({
    symbol: Joi.string()
      .min(1)
      .max(10)
      .required()
      .messages({
        'string.min': 'Stock symbol must be at least 1 character',
        'string.max': 'Stock symbol cannot exceed 10 characters',
        'any.required': 'Stock symbol is required'
      }),
    quantity: Joi.number()
      .positive()
      .required()
      .messages({
        'number.positive': 'Quantity must be positive',
        'any.required': 'Quantity is required'
      }),
    buyPrice: Joi.number()
      .positive()
      .required()
      .messages({
        'number.positive': 'Buy price must be positive',
        'any.required': 'Buy price is required'
      }),
    buyDate: Joi.date()
      .max('now')
      .optional()
      .messages({
        'date.max': 'Buy date cannot be in the future'
      }),
    notes: Joi.string()
      .max(500)
      .optional()
      .messages({
        'string.max': 'Notes cannot exceed 500 characters'
      }),
    tags: Joi.array()
      .items(Joi.string().max(50))
      .optional()
      .messages({
        'array.base': 'Tags must be an array',
        'string.max': 'Each tag cannot exceed 50 characters'
      })
  });

  return schema.validate(data);
};

// Trading rule validation schema
const validateTradingRule = (data) => {
  const schema = Joi.object({
    name: Joi.string()
      .min(1)
      .max(100)
      .required()
      .messages({
        'string.min': 'Rule name must be at least 1 character',
        'string.max': 'Rule name cannot exceed 100 characters',
        'any.required': 'Rule name is required'
      }),
    description: Joi.string()
      .max(500)
      .optional()
      .messages({
        'string.max': 'Description cannot exceed 500 characters'
      }),
    symbol: Joi.string()
      .min(1)
      .max(10)
      .required()
      .messages({
        'string.min': 'Stock symbol must be at least 1 character',
        'string.max': 'Stock symbol cannot exceed 10 characters',
        'any.required': 'Stock symbol is required'
      }),
    type: Joi.string()
      .valid('RSI', 'MACD', 'MOVING_AVERAGE', 'PRICE', 'VOLUME', 'CUSTOM')
      .required()
      .messages({
        'any.only': 'Invalid rule type',
        'any.required': 'Rule type is required'
      }),
    condition: Joi.string()
      .valid('<', '<=', '=', '>=', '>', 'CROSSES_ABOVE', 'CROSSES_BELOW')
      .required()
      .messages({
        'any.only': 'Invalid condition',
        'any.required': 'Condition is required'
      }),
    threshold: Joi.number()
      .required()
      .messages({
        'any.required': 'Threshold is required'
      }),
    secondaryThreshold: Joi.number()
      .optional()
      .messages({
        'number.base': 'Secondary threshold must be a number'
      }),
    timeframe: Joi.string()
      .valid('1m', '5m', '15m', '1h', '4h', '1d')
      .default('1d')
      .messages({
        'any.only': 'Invalid timeframe'
      }),
    action: Joi.string()
      .valid('BUY', 'SELL', 'ALERT_ONLY')
      .required()
      .messages({
        'any.only': 'Invalid action',
        'any.required': 'Action is required'
      }),
    quantity: Joi.number()
      .positive()
      .when('action', {
        is: Joi.string().valid('BUY', 'SELL'),
        then: Joi.required(),
        otherwise: Joi.optional()
      })
      .messages({
        'number.positive': 'Quantity must be positive',
        'any.required': 'Quantity is required for BUY/SELL actions'
      }),
    autoTrade: Joi.boolean()
      .default(false)
      .messages({
        'boolean.base': 'Auto trade must be a boolean'
      }),
    maxTriggers: Joi.number()
      .integer()
      .min(-1)
      .default(-1)
      .messages({
        'number.integer': 'Max triggers must be an integer',
        'number.min': 'Max triggers cannot be less than -1'
      }),
    cooldownPeriod: Joi.number()
      .integer()
      .min(0)
      .default(0)
      .messages({
        'number.integer': 'Cooldown period must be an integer',
        'number.min': 'Cooldown period cannot be negative'
      }),
    priority: Joi.number()
      .integer()
      .min(1)
      .max(10)
      .default(1)
      .messages({
        'number.integer': 'Priority must be an integer',
        'number.min': 'Priority must be at least 1',
        'number.max': 'Priority cannot exceed 10'
      }),
    notifications: Joi.object({
      email: Joi.boolean().default(true),
      push: Joi.boolean().default(false),
      webhook: Joi.boolean().default(false),
      webhookUrl: Joi.string().uri().optional()
    }).optional(),
    tags: Joi.array()
      .items(Joi.string().max(50))
      .optional()
      .messages({
        'array.base': 'Tags must be an array',
        'string.max': 'Each tag cannot exceed 50 characters'
      })
  });

  return schema.validate(data);
};

// Stock search validation schema
const validateStockSearch = (data) => {
  const schema = Joi.object({
    q: Joi.string()
      .min(1)
      .max(50)
      .required()
      .messages({
        'string.min': 'Search query must be at least 1 character',
        'string.max': 'Search query cannot exceed 50 characters',
        'any.required': 'Search query is required'
      }),
    limit: Joi.number()
      .integer()
      .min(1)
      .max(100)
      .default(10)
      .messages({
        'number.integer': 'Limit must be an integer',
        'number.min': 'Limit must be at least 1',
        'number.max': 'Limit cannot exceed 100'
      })
  });

  return schema.validate(data);
};

// Chart data validation schema
const validateChartData = (data) => {
  const schema = Joi.object({
    period: Joi.string()
      .valid('1d', '5d', '1m', '3m', '6m', '1y', '2y', '5y', 'max')
      .default('1d')
      .messages({
        'any.only': 'Invalid period'
      }),
    interval: Joi.string()
      .valid('1m', '5m', '15m', '30m', '1h', '1d', '1w', '1mo')
      .default('5m')
      .messages({
        'any.only': 'Invalid interval'
      })
  });

  return schema.validate(data);
};

// Prediction validation schema
const validatePrediction = (data) => {
  const schema = Joi.object({
    horizon: Joi.string()
      .valid('1d', '7d', '30d')
      .default('7d')
      .messages({
        'any.only': 'Invalid prediction horizon'
      })
  });

  return schema.validate(data);
};

// Notification settings validation schema
const validateNotificationSettings = (data) => {
  const schema = Joi.object({
    emailAlerts: Joi.boolean().optional(),
    pushAlerts: Joi.boolean().optional(),
    tradeNotifications: Joi.boolean().optional(),
    predictionNotifications: Joi.boolean().optional()
  });

  return schema.validate(data);
};

// Profile update validation schema
const validateProfileUpdate = (data) => {
  const schema = Joi.object({
    firstName: Joi.string()
      .min(2)
      .max(50)
      .optional()
      .messages({
        'string.min': 'First name must be at least 2 characters long',
        'string.max': 'First name cannot exceed 50 characters'
      }),
    lastName: Joi.string()
      .min(2)
      .max(50)
      .optional()
      .messages({
        'string.min': 'Last name must be at least 2 characters long',
        'string.max': 'Last name cannot exceed 50 characters'
      }),
    preferences: Joi.object({
      theme: Joi.string().valid('light', 'dark', 'auto').optional(),
      timezone: Joi.string().optional(),
      currency: Joi.string().optional(),
      notifications: Joi.object({
        email: Joi.boolean().optional(),
        push: Joi.boolean().optional(),
        tradeAlerts: Joi.boolean().optional(),
        predictionAlerts: Joi.boolean().optional()
      }).optional()
    }).optional()
  });

  return schema.validate(data);
};

module.exports = {
  validateRegistration,
  validateLogin,
  validatePortfolioStock,
  validateTradingRule,
  validateStockSearch,
  validateChartData,
  validatePrediction,
  validateNotificationSettings,
  validateProfileUpdate
}; 