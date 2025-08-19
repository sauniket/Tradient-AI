const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// In-memory storage fallback
const users = new Map();

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 6 },
  firstName: { type: String, required: true, trim: true },
  lastName: { type: String, required: true, trim: true },
  isEmailVerified: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  isLocked: { type: Boolean, default: false },
  loginAttempts: { type: Number, default: 0 },
  lockUntil: { type: Date },
  lastLogin: { type: Date },
  passwordResetToken: String,
  passwordResetExpires: Date,

  preferences: {
    theme: { type: String, enum: ['light', 'dark'], default: 'light' },
    notifications: {
      email: { type: Boolean, default: true },
      push: { type: Boolean, default: false },
      tradeAlerts: { type: Boolean, default: true },
      marketUpdates: { type: Boolean, default: true }
    },
    tradingPreferences: {
      riskTolerance: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
      preferredStocks: [String],
      autoTrading: { type: Boolean, default: false }
    }
  },

  // Added automation defaults for fallback
  automation: {
    automationEnabled: { type: Boolean, default: false },
    paperTrading: { type: Boolean, default: true },
    realTrading: { type: Boolean, default: false },
    maxTradeAmount: { type: Number, default: 1000 },
    riskLevel: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
    stopLoss: { type: Number, default: 0.05 },
    takeProfit: { type: Number, default: 0.1 },
    maxOpenTrades: { type: Number, default: 5 },
    tradingHours: {
      start: { type: String, default: '09:30' },
      end: { type: String, default: '16:00' }
    },
    allowedSymbols: [String],
    excludedSymbols: [String]
  },

  subscription: {
    plan: { type: String, enum: ['free', 'basic', 'premium', 'enterprise'], default: 'free' },
    startDate: { type: Date, default: Date.now },
    endDate: Date,
    features: [String]
  }
}, { timestamps: true });

// Virtual for full name
userSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`;
});

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  if (typeof this.password === 'string' && /^\$2[aby]\$/.test(this.password)) return next();
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Increment login attempts
userSchema.methods.incLoginAttempts = async function () {
  this.loginAttempts += 1;
  if (this.loginAttempts >= 5) {
    this.isLocked = true;
    this.lockUntil = new Date(Date.now() + 30 * 60 * 1000);
  }
  await this.save();
};

// Reset login attempts
userSchema.methods.resetLoginAttempts = async function () {
  this.loginAttempts = 0;
  this.isLocked = false;
  this.lockUntil = undefined;
  this.lastLogin = new Date();
  await this.save();
};

// Find by email (with fallback)
userSchema.statics.findByEmail = async function (email) {
  try {
    if (mongoose.connection.readyState === 1) {
      return await this.findOne({ email: email.toLowerCase() });
    }
  } catch {
    console.log('MongoDB not available, using in-memory storage');
  }
  const user = users.get(email.toLowerCase());
  return user ? new this(user) : null;
};

// Save with fallback
userSchema.methods.save = async function () {
  try {
    if (mongoose.connection.readyState === 1) {
      return await mongoose.Model.prototype.save.call(this);
    }
  } catch {
    console.log('MongoDB not available, using in-memory storage');
  }
  if (this.password && !/^\$2[aby]\$/.test(this.password)) {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
  }
  if (!this._id) {
    this._id = new mongoose.Types.ObjectId();
  }
  users.set(this.email.toLowerCase(), this);
  return this;
};

// Create with fallback
userSchema.statics.create = async function (userData) {
  try {
    if (mongoose.connection.readyState === 1) {
      return await this.create(userData);
    }
  } catch {
    console.log('MongoDB not available, using in-memory storage');
  }
  const user = new this(userData);
  await user.save();
  return user;
};

// Find by ID with fallback
userSchema.statics.findById = async function (id) {
  try {
    if (mongoose.connection.readyState === 1) {
      return await mongoose.Model.findById.call(this, id);
    }
  } catch {
    console.log('MongoDB not available, using in-memory storage');
  }
  for (const user of users.values()) {
    if (user._id.toString() === id.toString()) {
      return new this(user);
    }
  }
  return null;
};

module.exports = mongoose.model('User', userSchema);
