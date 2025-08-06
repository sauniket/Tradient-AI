import api from './axios';

export const predictionsAPI = {
  // Get prediction for a stock
  getPrediction: (symbol, horizon = '7d') => 
    api.get(`/predictions/${symbol}`, { params: { horizon } }),
  
  // Get batch predictions
  getBatchPredictions: (symbols, horizon = '7d') => 
    api.post('/predictions/batch', { symbols, horizon }),
  
  // Get prediction history
  getHistory: (symbol, params) => 
    api.get(`/predictions/history/${symbol}`, { params }),
  
  // Get prediction accuracy
  getAccuracy: () => api.get('/predictions/accuracy')
}; 