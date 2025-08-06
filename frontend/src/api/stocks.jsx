import api from './axios';

export const stocksAPI = {
  // Search stocks
  searchStocks: (query, limit = 10) => api.get('/stocks/search', { params: { q: query, limit } }),
  
  // Get stock quote
  getQuote: (symbol) => api.get(`/stocks/${symbol}/quote`),
  
  // Get stock chart data
  getChart: (symbol, period = '1d', interval = '5m') => 
    api.get(`/stocks/${symbol}/chart`, { params: { period, interval } }),
  
  // Get technical indicators
  getIndicators: (symbol, indicator = 'RSI', interval = 'daily', timePeriod = 14) =>
    api.get(`/stocks/${symbol}/indicators`, { params: { indicator, interval, timePeriod } }),
  
  // Get company profile
  getProfile: (symbol) => api.get(`/stocks/${symbol}/profile`),
  
  // Get stock news
  getNews: (symbol, from, to) => api.get(`/stocks/${symbol}/news`, { params: { from, to } }),
  
  // Get market overview
  getMarketOverview: () => api.get('/stocks/market/overview')
}; 