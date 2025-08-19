import api from './axios';

export const portfolioAPI = {
  /** Get the user's full portfolio */
  getPortfolio: () => api.get('/portfolio'),

  /** Add a stock to the portfolio */
  addStock: (data) => api.post('/portfolio/stocks', data),

  /** Update stock details (e.g., quantity, price) */
  updateStock: (symbol, data) => api.put(`/portfolio/stocks/${symbol}`, data),

  /** Remove stock from portfolio (optional quantity parameter) */
  removeStock: (symbol, quantity) =>
    api.delete(`/portfolio/stocks/${symbol}`, {
      params: { quantity },
    }),

  /** Get overall portfolio performance (returns summary stats) */
  getPerformance: () => api.get('/portfolio/performance'),

  /** Get portfolio transaction/history data */
  getHistory: (params) => api.get('/portfolio/history', { params }),
};
