const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

// Import routes
const authRoutes = require('./routes/auth');
const portfolioRoutes = require('./routes/portfolio');
const stockRoutes = require('./routes/stocks');
const predictionRoutes = require('./routes/predictions');
const ruleRoutes = require('./routes/rules');
const automationRoutes = require('./routes/automation');
const notificationRoutes = require('./routes/notifications');
const analyticsRoutes = require('./routes/analytics');

// Import middleware
const { errorHandler } = require('./middleware/errorHandler');
const { auth: authMiddleware } = require('./middleware/auth');

// Import services
const { initializeCronJobs } = require('./jobs/cronJobs');
const { initializeSocket } = require('./services/socketService');

const app = express();
const PORT = process.env.PORT || 5000;

// Security middleware
app.use(helmet());
app.use(compression());

// CORS configuration
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3001',
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100, // limit each IP to 100 requests per windowMs
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many requests from this IP, please try again later.'
    }
  }
});
app.use('/api/', limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging middleware
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Tradient AI Backend is running',
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version || '1.0.0'
  });
});

// API routes
const apiVersion = process.env.API_VERSION || 'v1';
app.use(`/api/${apiVersion}/auth`, authRoutes);

app.use(`/api/${apiVersion}/portfolio`, authMiddleware, portfolioRoutes);
app.use(`/api/${apiVersion}/stocks`, stockRoutes);
app.use(`/api/${apiVersion}/predictions`, predictionRoutes);
app.use(`/api/${apiVersion}/rules`, authMiddleware, ruleRoutes);
app.use(`/api/${apiVersion}/automation`, authMiddleware, automationRoutes);
app.use(`/api/${apiVersion}/notifications`, authMiddleware, notificationRoutes);
app.use(`/api/${apiVersion}/analytics`, authMiddleware, analyticsRoutes);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'ROUTE_NOT_FOUND',
      message: `Route ${req.originalUrl} not found`
    }
  });
});

// Error handling middleware
app.use(errorHandler);

// Database connection
console.log("👉 Attempting to connect to MongoDB...");

let retryCount = 0;
const connectDB = async () => {
  try {
    const mongoURI = process.env.NODE_ENV === 'production'
      ? process.env.MONGODB_URI_PROD
      : process.env.MONGODB_URI;

    if (!mongoURI || typeof mongoURI !== 'string') {
      console.log('⚠️ MongoDB URI not found, using in-memory storage');
      return;
    }

    await mongoose.connect(mongoURI, {
      // Remove deprecated options
    });

    mongoose.connection.on('connected', () => {
      console.log('✅ MongoDB connected successfully');
      retryCount = 0; // Reset retry count on successful connection
    });

    mongoose.connection.on('error', (err) => {
      console.error(`❌ MongoDB connection error: ${err.message}`);
      console.log('⚠️ Falling back to in-memory storage');
    });

    mongoose.connection.on('disconnected', () => {
      console.log('❌ MongoDB disconnected');
      console.log('⚠️ Using in-memory storage as fallback');
      // Don't exit process, just use in-memory storage
    });
  } catch (error) {
    console.error('❌ Error connecting to MongoDB:', error.message);
    console.log('⚠️ Using in-memory storage as fallback');
    // Don't exit process, continue with in-memory storage
  }
};

// Initialize services
const initializeServices = async () => {
  try {
    // Initialize cron jobs
    await initializeCronJobs();
    console.log('✅ Cron jobs initialized');
    
  } catch (error) {
    console.error('❌ Service initialization error:', error.message);
  }
};

// Start server
const startServer = async () => {
  try {
    // Try to connect to database (will fallback to in-memory if fails)
    await connectDB();

    // Initialize services
    await initializeServices();

    // Start server
    const server = app.listen(PORT, () => {
      console.log(`🚀 Tradient AI Backend running on port ${PORT}`);
      console.log(`📊 Environment: ${process.env.NODE_ENV}`);
      console.log(`🔗 API Base URL: http://localhost:${PORT}/api/${apiVersion}`);
      console.log(`💾 Storage: ${mongoose.connection.readyState === 1 ? 'MongoDB' : 'In-Memory'}`);
    });

    // Initialize Socket.IO after server starts
    initializeSocket(server);
    console.log('✅ Socket.IO initialized');

    // Graceful shutdown
    process.on('SIGTERM', () => {
      console.log('SIGTERM received, shutting down gracefully');
      server.close(() => {
        console.log('Process terminated');
        if (mongoose.connection.readyState === 1) {
          mongoose.connection.close();
        }
      });
    });
    
  } catch (error) {
    console.error('❌ Server startup error:', error.message);
    process.exit(1);
  }
};

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', err);
  process.exit(1);
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
  process.exit(1);
});

// Start the server
startServer();

module.exports = app; 