const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// In-memory storage fallback
const users = new Map();

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  firstName: {
    type: String,
    required: true,
    trim: true
  },
  lastName: {
    type: String,
    required: true,
    trim: true
  },
  isEmailVerified: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isLocked: {
    type: Boolean,
    default: false
  },
  loginAttempts: {
    type: Number,
    default: 0
  },
  lockUntil: {
    type: Date
  },
  lastLogin: {
    type: Date
  },
  passwordResetToken: String,
  passwordResetExpires: Date,
  preferences: {
    theme: {
      type: String,
      enum: ['light', 'dark'],
      default: 'light'
    },
    notifications: {
      email: { type: Boolean, default: true },
      push: { type: Boolean, default: false }
    },
    tradingPreferences: {
      riskTolerance: {
        type: String,
        enum: ['low', 'medium', 'high'],
        default: 'medium'
      },
      preferredStocks: [String],
      autoTrading: { type: Boolean, default: false }
    }
  },
  subscription: {
    plan: {
      type: String,
      enum: ['free', 'basic', 'premium', 'enterprise'],
      default: 'free'
    },
    startDate: {
      type: Date,
      default: Date.now
    },
    endDate: Date,
    features: [String]
  }
}, {
  timestamps: true
});

// Virtual for full name
userSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Increment login attempts
userSchema.methods.incLoginAttempts = async function() {
  this.loginAttempts += 1;
  
  if (this.loginAttempts >= 5) {
    this.isLocked = true;
    this.lockUntil = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes
  }
  
  await this.save();
};

// Reset login attempts
userSchema.methods.resetLoginAttempts = async function() {
  this.loginAttempts = 0;
  this.isLocked = false;
  this.lockUntil = undefined;
  this.lastLogin = new Date();
  await this.save();
};

// Find by email (with fallback)
userSchema.statics.findByEmail = async function(email) {
  try {
    // Try MongoDB first
    if (mongoose.connection.readyState === 1) {
      return await this.findOne({ email: email.toLowerCase() });
    }
  } catch (error) {
    console.log('MongoDB not available, using in-memory storage');
  }
  
  // Fallback to in-memory storage
  const user = users.get(email.toLowerCase());
  if (user) {
    return new this(user);
  }
  return null;
};

// Save method with fallback
userSchema.methods.save = async function() {
  try {
    // Try MongoDB first
    if (mongoose.connection.readyState === 1) {
      return await mongoose.Model.prototype.save.call(this);
    }
  } catch (error) {
    console.log('MongoDB not available, using in-memory storage');
  }
  
  // Fallback to in-memory storage
  if (!this._id) {
    this._id = new mongoose.Types.ObjectId();
  }
  users.set(this.email.toLowerCase(), this);
  return this;
};

// Static method to create new user with fallback
userSchema.statics.create = async function(userData) {
  try {
    // Try MongoDB first
    if (mongoose.connection.readyState === 1) {
      return await this.create(userData);
    }
  } catch (error) {
    console.log('MongoDB not available, using in-memory storage');
  }
  
  // Fallback to in-memory storage
  const user = new this(userData);
  await user.save();
  return user;
};

// Find by ID with fallback
userSchema.statics.findById = async function(id) {
  try {
    // Try MongoDB first
    if (mongoose.connection.readyState === 1) {
      return await mongoose.Model.findById.call(this, id);
    }
  } catch (error) {
    console.log('MongoDB not available, using in-memory storage');
  }
  
  // Fallback to in-memory storage
  for (const user of users.values()) {
    if (user._id.toString() === id.toString()) {
      // Create a proper Mongoose document-like object
      const userDoc = new this(user);
      return userDoc;
    }
  }
  return null;
};

module.exports = mongoose.model('User', userSchema); 