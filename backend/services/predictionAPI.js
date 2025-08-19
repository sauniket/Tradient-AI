const axios = require('axios');
const { AppError } = require('../middleware/errorHandler');

class PredictionAPIService {
  constructor() {
    this.baseURL = process.env.ML_SERVICE_URL || 'http://localhost:8000';
    this.timeout = parseInt(process.env.ML_SERVICE_TIMEOUT || '10000', 10);
  }

  // Get single prediction
  async getPrediction(symbol, horizon = '7d') {
    try {
      const response = await axios.get(`${this.baseURL}/predict`, {
        params: {
          symbol: symbol.toUpperCase(),
          horizon
        },
        timeout: this.timeout
      });

      const data = response.data || {};

      return {
        symbol: symbol.toUpperCase(),
        horizon,
        predictions: data.predictions || [],
        confidence: data.confidence ?? null,
        trend: data.trend || 'unknown',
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
      const response = await axios.post(
        `${this.baseURL}/predict/batch`,
        {
          symbols: symbols.map(s => s.toUpperCase()),
          horizon
        },
        { timeout: this.timeout }
      );

      return response.data.predictions || {};
    } catch (error) {
      if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND') {
        throw new AppError('ML service is unavailable', 503, 'SERVICE_UNAVAILABLE');
      }
      throw new AppError('Failed to get batch predictions', 500, 'PREDICTION_ERROR');
    }
  }

  // Check ML service health
  async getServiceStatus() {
    try {
      const response = await axios.get(`${this.baseURL}/health`, {
        timeout: 5000
      });

      const data = response.data || {};

      return {
        status: 'healthy',
        models: data.models || [],
        lastUpdated: data.lastUpdated || null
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

      return response.data.accuracy || {};
    } catch (error) {
      throw new AppError('Failed to get model accuracy', 500, 'ACCURACY_ERROR');
    }
  }
}

// Singleton export
const predictionAPIService = new PredictionAPIService();

module.exports = {
  getPrediction: (symbol, horizon) => predictionAPIService.getPrediction(symbol, horizon),
  getBatchPredictions: (symbols, horizon) => predictionAPIService.getBatchPredictions(symbols, horizon),
  getServiceStatus: () => predictionAPIService.getServiceStatus(),
  getModelAccuracy: () => predictionAPIService.getModelAccuracy()
};
