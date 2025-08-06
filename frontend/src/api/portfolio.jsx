import api from './axios';

export const portfolioAPI = {
  // Get user's portfolio
  getPortfolio: () => api.get('/portfolio'),
  
  // Add stock to portfolio
  addStock: (data) => api.post('/portfolio/stocks', data),
  
  // Update stock in portfolio
  updateStock: (symbol, data) => api.put(`/portfolio/stocks/${symbol}`, data),
  
  // Remove stock from portfolio
  removeStock: (symbol, quantity) => api.delete(`/portfolio/stocks/${symbol}?quantity=${quantity}`),
  
  // Get portfolio performance
  getPerformance: () => api.get('/portfolio/performance'),
  
  // Get portfolio history
  getHistory: (params) => api.get('/portfolio/history', { params })
}; 