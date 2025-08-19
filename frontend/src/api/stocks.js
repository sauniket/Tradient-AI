import api from './axios';

export const stocksAPI = {
  /** Search for stocks by query */
  searchStocks: (query, limit = 10) =>
    api.get('/stocks/search', { params: { q: query, limit } }),

  /** Get latest stock quote */
  getQuote: (symbol) => api.get(`/stocks/${symbol}/quote`),

  /** Get stock chart data for given period & interval */
  getChart: (symbol, period = '1d', interval = '5m') =>
    api.get(`/stocks/${symbol}/chart`, { params: { period, interval } }),

  /** Get specific technical indicators (e.g., RSI, MACD) */
  getIndicators: (
    symbol,
    indicator = 'RSI',
    interval = 'daily',
    timePeriod = 14
  ) =>
    api.get(`/stocks/${symbol}/indicators`, {
      params: { indicator, interval, timePeriod },
    }),

  /** Get company profile info */
  getProfile: (symbol) => api.get(`/stocks/${symbol}/profile`),

  /** Get news related to a stock in a date range */
  getNews: (symbol, from, to) =>
    api.get(`/stocks/${symbol}/news`, { params: { from, to } }),

  /** Get market-wide overview data */
  getMarketOverview: () => api.get('/stocks/market/overview'),
};
