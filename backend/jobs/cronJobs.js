const cron = require('node-cron');
const { getStockQuote } = require('../services/stockAPI');
const TradingRule = require('../models/TradingRule');
const Portfolio = require('../models/Portfolio');

// Initialize cron jobs
const initializeCronJobs = async () => {
  console.log('🕐 Initializing cron jobs...');

  // Update stock prices every 5 minutes during market hours
  cron.schedule(process.env.CRON_STOCK_UPDATE || '*/5 * * * *', async () => {
    try {
      console.log('📈 Updating stock prices...');
      await updateStockPrices();
    } catch (error) {
      console.error('❌ Error updating stock prices:', error.message);
    }
  }, {
    scheduled: true,
    timezone: 'America/New_York'
  });

  // Check trading rules every 5 minutes
  cron.schedule(process.env.CRON_RULE_CHECK || '*/5 * * * *', async () => {
    try {
      console.log('🔍 Checking trading rules...');
      await checkTradingRules();
    } catch (error) {
      console.error('❌ Error checking trading rules:', error.message);
    }
  }, {
    scheduled: true,
    timezone: 'America/New_York'
  });

  // Update predictions every 6 hours
  cron.schedule(process.env.CRON_PREDICTION_UPDATE || '0 */6 * * *', async () => {
    try {
      console.log('🤖 Updating predictions...');
      await updatePredictions();
    } catch (error) {
      console.error('❌ Error updating predictions:', error.message);
    }
  }, {
    scheduled: true,
    timezone: 'America/New_York'
  });

  console.log('✅ Cron jobs initialized successfully');
};

// Update stock prices for all portfolios
const updateStockPrices = async () => {
  try {
    // Get all portfolios with stocks
    const portfolios = await Portfolio.find({
      'stocks.0': { $exists: true }
    }).populate('userId');

    for (const portfolio of portfolios) {
      const symbols = portfolio.stocks.map(stock => stock.symbol);
      const priceUpdates = {};

      // Get current prices for all stocks in portfolio
      for (const symbol of symbols) {
        try {
          const quote = await getStockQuote(symbol);
          if (quote && quote.price) {
            priceUpdates[symbol] = quote.price;
          }
        } catch (error) {
          console.error(`Failed to get price for ${symbol}:`, error.message);
        }
      }

      // Update portfolio with current prices
      if (Object.keys(priceUpdates).length > 0) {
        await portfolio.updateStockPrices(priceUpdates);
        console.log(`Updated prices for portfolio ${portfolio._id}`);
      }
    }
  } catch (error) {
    console.error('Error in updateStockPrices:', error);
  }
};

// Check trading rules and trigger actions
const checkTradingRules = async () => {
  try {
    // Get all active trading rules
    const activeRules = await TradingRule.find({
      isActive: true
    }).populate('userId');

    for (const rule of activeRules) {
      try {
        // Check if rule can be triggered
        if (!rule.canTrigger()) {
          continue;
        }

        // Get current stock data
        const quote = await getStockQuote(rule.symbol);
        if (!quote) {
          continue;
        }

        // Check if rule conditions are met
        const shouldTrigger = await evaluateRule(rule, quote);
        
        if (shouldTrigger) {
          // Trigger the rule
          await triggerRule(rule, quote);
        }
      } catch (error) {
        console.error(`Error checking rule ${rule._id}:`, error.message);
      }
    }
  } catch (error) {
    console.error('Error in checkTradingRules:', error);
  }
};

// Evaluate if a rule should be triggered
const evaluateRule = async (rule, quote) => {
  const { type, condition, threshold, secondaryThreshold } = rule;
  
  switch (type) {
    case 'PRICE':
      return evaluatePriceCondition(quote.price, condition, threshold);
    
    case 'RSI':
      // TODO: Get RSI value from technical indicators
      return false;
    
    case 'MACD':
      // TODO: Get MACD values from technical indicators
      return false;
    
    case 'MOVING_AVERAGE':
      // TODO: Get moving average values
      return false;
    
    case 'VOLUME':
      return evaluateVolumeCondition(quote.volume, condition, threshold);
    
    default:
      return false;
  }
};

// Evaluate price-based conditions
const evaluatePriceCondition = (currentPrice, condition, threshold) => {
  switch (condition) {
    case '<':
      return currentPrice < threshold;
    case '<=':
      return currentPrice <= threshold;
    case '=':
      return Math.abs(currentPrice - threshold) < 0.01;
    case '>=':
      return currentPrice >= threshold;
    case '>':
      return currentPrice > threshold;
    default:
      return false;
  }
};

// Evaluate volume-based conditions
const evaluateVolumeCondition = (currentVolume, condition, threshold) => {
  switch (condition) {
    case '<':
      return currentVolume < threshold;
    case '<=':
      return currentVolume <= threshold;
    case '=':
      return Math.abs(currentVolume - threshold) < 1000;
    case '>=':
      return currentVolume >= threshold;
    case '>':
      return currentVolume > threshold;
    default:
      return false;
  }
};

// Trigger a trading rule
const triggerRule = async (rule, quote) => {
  try {
    // Update rule trigger count and timestamp
    await rule.trigger();

    // Execute action based on rule type
    switch (rule.action) {
      case 'BUY':
        await executeBuyOrder(rule, quote);
        break;
      case 'SELL':
        await executeSellOrder(rule, quote);
        break;
      case 'ALERT_ONLY':
        await sendAlert(rule, quote);
        break;
    }

    console.log(`Rule ${rule.name} triggered for ${rule.symbol}`);
  } catch (error) {
    console.error(`Error triggering rule ${rule._id}:`, error.message);
  }
};

// Execute buy order
const executeBuyOrder = async (rule, quote) => {
  // TODO: Implement buy order execution
  // This could be paper trading or real trading based on user settings
  console.log(`Executing BUY order for ${rule.symbol}: ${rule.quantity} shares at $${quote.price}`);
};

// Execute sell order
const executeSellOrder = async (rule, quote) => {
  // TODO: Implement sell order execution
  console.log(`Executing SELL order for ${rule.symbol}: ${rule.quantity} shares at $${quote.price}`);
};

// Send alert notification
const sendAlert = async (rule, quote) => {
  // TODO: Implement alert sending
  console.log(`Sending alert for ${rule.symbol}: ${rule.name} triggered at $${quote.price}`);
};

// Update predictions
const updatePredictions = async () => {
  try {
    // TODO: Implement prediction updates
    // This could involve retraining models or updating prediction data
    console.log('Updating predictions...');
  } catch (error) {
    console.error('Error updating predictions:', error);
  }
};

// Stop all cron jobs
const stopCronJobs = () => {
  console.log('🛑 Stopping cron jobs...');
  // Note: node-cron doesn't have a built-in stop all method
  // You would need to store references to jobs and stop them individually
};

module.exports = {
  initializeCronJobs,
  updateStockPrices,
  checkTradingRules,
  updatePredictions,
  stopCronJobs
}; 