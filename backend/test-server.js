const express = require('express');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();

// Test basic server setup
app.get('/test', (req, res) => {
  res.json({ message: 'Server is working!' });
});

const PORT = process.env.PORT || 5000;

// Test database connection
const testDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/tradient_ai';
    console.log('Testing MongoDB connection...');
    await mongoose.connect(mongoURI, {
      // Remove deprecated options
    });
    console.log('✅ MongoDB connection successful');
    return true;
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    return false;
  }
};

// Test route imports
const testRoutes = () => {
  try {
    console.log('Testing route imports...');
    require('./routes/auth');
    require('./routes/portfolio');
    require('./routes/stocks');
    require('./routes/predictions');
    require('./routes/rules');
    require('./routes/automation');
    require('./routes/notifications');
    require('./routes/analytics');
    console.log('✅ All routes imported successfully');
    return true;
  } catch (error) {
    console.error('❌ Route import failed:', error.message);
    return false;
  }
};

// Test middleware imports
const testMiddleware = () => {
  try {
    console.log('Testing middleware imports...');
    require('./middleware/auth');
    require('./middleware/errorHandler');
    console.log('✅ All middleware imported successfully');
    return true;
  } catch (error) {
    console.error('❌ Middleware import failed:', error.message);
    return false;
  }
};

// Test services imports
const testServices = () => {
  try {
    console.log('Testing services imports...');
    require('./services/stockAPI');
    require('./services/predictionAPI');
    require('./services/socketService');
    console.log('✅ All services imported successfully');
    return true;
  } catch (error) {
    console.error('❌ Services import failed:', error.message);
    return false;
  }
};

// Run all tests
const runTests = async () => {
  console.log('🧪 Running server tests...\n');
  
  const dbTest = await testDB();
  const routesTest = testRoutes();
  const middlewareTest = testMiddleware();
  const servicesTest = testServices();
  
  console.log('\n📊 Test Results:');
  console.log(`Database: ${dbTest ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`Routes: ${routesTest ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`Middleware: ${middlewareTest ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`Services: ${servicesTest ? '✅ PASS' : '❌ FAIL'}`);
  
  if (dbTest && routesTest && middlewareTest && servicesTest) {
    console.log('\n🎉 All tests passed! Server should start successfully.');
  } else {
    console.log('\n⚠️ Some tests failed. Please check the errors above.');
  }
  
  process.exit(0);
};

runTests(); 