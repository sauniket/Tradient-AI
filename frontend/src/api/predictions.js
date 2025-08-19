import api from './axios';

export const predictionsAPI = {
  /** Get prediction for a single stock */
  getPrediction: (symbol, horizon = '7d') =>
    api.get(`/predictions/${symbol}`, {
      params: { horizon },
    }),

  /** Get batch predictions for multiple stocks */
  getBatchPredictions: (symbols, horizon = '7d') =>
    api.post('/predictions/batch', {
      symbols,
      horizon,
    }),

  /** Get historical prediction data for a stock */
  getHistory: (symbol, params) =>
    api.get(`/predictions/history/${symbol}`, { params }),

  /** Get prediction model accuracy statistics */
  getAccuracy: () => api.get('/predictions/accuracy'),
};
