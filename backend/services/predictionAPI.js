const axios = require('axios');
const { AppError } = require('../middleware/errorHandler');

class PredictionAPIService {
  constructor() {
    this.baseURL = process.env.ML_SERVICE_URL || 'http://localhost:8000';
    this.timeout = parseInt(process.env.ML_SERVICE_TIMEOUT) || 10000;
  }

  // Get prediction from ML service
  async getPrediction(symbol, horizon = '7d') {
    try {
      const response = await axios.get(`${this.baseURL}/predict`, {
        params: {
          symbol: symbol.toUpperCase(),
          horizon
        },
        timeout: this.timeout
      });

      return {
        symbol: symbol.toUpperCase(),
        horizon,
        predictions: response.data.predictions,
        confidence: response.data.confidence,
        trend: response.data.trend,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND') {
        throw new AppError('ML service is unavailable', 503, 'SERVICE_UNAVAILABLE');
      }
      
      if (error.response?.status === 404) {
        throw new AppError('Prediction not available for this symbol', 404, 'PREDICTION_NOT_FOUND');
      }
      
      throw new AppError('Failed to get prediction', 500, 'PREDICTION_ERROR');
    }
  }

  // Get batch predictions
  async getBatchPredictions(symbols, horizon = '7d') {
    try {
      const response = await axios.post(`${this.baseURL}/predict/batch`, {
        symbols: symbols.map(s => s.toUpperCase()),
        horizon
      }, {
        timeout: this.timeout
      });

      return response.data.predictions;
    } catch (error) {
      if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND') {
        throw new AppError('ML service is unavailable', 503, 'SERVICE_UNAVAILABLE');
      }
      
      throw new AppError('Failed to get batch predictions', 500, 'PREDICTION_ERROR');
    }
  }

  // Get ML service status
  async getServiceStatus() {
    try {
      const response = await axios.get(`${this.baseURL}/health`, {
        timeout: 5000
      });

      return {
        status: 'healthy',
        models: response.data.models,
        lastUpdated: response.data.lastUpdated
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        error: error.message
      };
    }
  }

  // Get model accuracy
  async getModelAccuracy() {
    try {
      const response = await axios.get(`${this.baseURL}/models/accuracy`, {
        timeout: this.timeout
      });

      return response.data.accuracy;
    } catch (error) {
      throw new AppError('Failed to get model accuracy', 500, 'ACCURACY_ERROR');
    }
  }
}

// Create singleton instance
const predictionAPIService = new PredictionAPIService();

// Export functions
module.exports = {
  getPrediction: (symbol, horizon) => predictionAPIService.getPrediction(symbol, horizon),
  getBatchPredictions: (symbols, horizon) => predictionAPIService.getBatchPredictions(symbols, horizon),
  getServiceStatus: () => predictionAPIService.getServiceStatus(),
  getModelAccuracy: () => predictionAPIService.getModelAccuracy()
}; 