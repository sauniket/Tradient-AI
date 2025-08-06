const axios = require('axios');
const { AppError } = require('../middleware/errorHandler');

class StockAPIService {
  constructor() {
    this.finnhubAPIKey = process.env.FINNHUB_API_KEY;
    this.alphaVantageAPIKey = process.env.ALPHA_VANTAGE_API_KEY;
    this.iexAPIKey = process.env.IEX_API_KEY;
    
    this.finnhubBaseURL = 'https://finnhub.io/api/v1';
    this.alphaVantageBaseURL = 'https://www.alphavantage.co/query';
    this.iexBaseURL = 'https://cloud.iexapis.com/stable';
    
    this.cache = new Map();
    this.cacheTimeout = 5 * 60 * 1000; // 5 minutes
  }

  // Get cached data or fetch from API
  async getCachedData(key, fetchFunction) {
    const cached = this.cache.get(key);
    if (cached && Date.now() - cached.timestamp < this.cacheTimeout) {
      return cached.data;
    }

    const data = await fetchFunction();
    this.cache.set(key, {
      data,
      timestamp: Date.now()
    });

    return data;
  }

  // Get stock quote using Finnhub API
  async getStockQuote(symbol) {
    if (!this.finnhubAPIKey) {
      throw new AppError('Finnhub API key not configured', 500, 'API_CONFIG_ERROR');
    }

    try {
      const response = await axios.get(`${this.finnhubBaseURL}/quote`, {
        params: {
          symbol: symbol.toUpperCase(),
          token: this.finnhubAPIKey
        },
        timeout: 10000
      });

      if (response.data.c === 0) {
        throw new AppError('Stock not found', 404, 'STOCK_NOT_FOUND');
      }

      return {
        symbol: symbol.toUpperCase(),
        price: response.data.c,
        change: response.data.d,
        changePercent: response.data.dp,
        high: response.data.h,
        low: response.data.l,
        open: response.data.o,
        previousClose: response.data.pc,
        timestamp: new Date(response.data.t * 1000)
      };
    } catch (error) {
      if (error.response?.status === 404) {
        throw new AppError('Stock not found', 404, 'STOCK_NOT_FOUND');
      }
      throw new AppError('Failed to fetch stock quote', 500, 'API_ERROR');
    }
  }

  // Search stocks using Finnhub API
  async searchStocks(query, limit = 10) {
    if (!this.finnhubAPIKey) {
      throw new AppError('Finnhub API key not configured', 500, 'API_CONFIG_ERROR');
    }

    try {
      const response = await axios.get(`${this.finnhubBaseURL}/search`, {
        params: {
          q: query,
          token: this.finnhubAPIKey
        },
        timeout: 10000
      });

      return response.data.result
        .slice(0, limit)
        .map(stock => ({
          symbol: stock.symbol,
          name: stock.description,
          type: stock.type,
          exchange: stock.primaryExchange
        }));
    } catch (error) {
      throw new AppError('Failed to search stocks', 500, 'API_ERROR');
    }
  }

  // Get stock chart data using Finnhub API
  async getStockChart(symbol, period = '1d', interval = '5m') {
    if (!this.finnhubAPIKey) {
      throw new AppError('Finnhub API key not configured', 500, 'API_CONFIG_ERROR');
    }

    const cacheKey = `chart_${symbol}_${period}_${interval}`;
    
    return this.getCachedData(cacheKey, async () => {
      try {
        const response = await axios.get(`${this.finnhubBaseURL}/stock/candle`, {
          params: {
            symbol: symbol.toUpperCase(),
            resolution: interval,
            from: this.getTimeFromPeriod(period),
            to: Math.floor(Date.now() / 1000),
            token: this.finnhubAPIKey
          },
          timeout: 15000
        });

        if (response.data.s !== 'ok') {
          throw new AppError('Failed to fetch chart data', 500, 'API_ERROR');
        }

        return {
          symbol: symbol.toUpperCase(),
          period,
          interval,
          candles: response.data.t.map((timestamp, index) => ({
            timestamp: new Date(timestamp * 1000),
            open: response.data.o[index],
            high: response.data.h[index],
            low: response.data.l[index],
            close: response.data.c[index],
            volume: response.data.v[index]
          }))
        };
      } catch (error) {
        throw new AppError('Failed to fetch chart data', 500, 'API_ERROR');
      }
    });
  }

  // Get technical indicators using Alpha Vantage API
  async getTechnicalIndicators(symbol, indicator = 'RSI', interval = 'daily', timePeriod = 14) {
    if (!this.alphaVantageAPIKey) {
      throw new AppError('Alpha Vantage API key not configured', 500, 'API_CONFIG_ERROR');
    }

    const cacheKey = `indicator_${symbol}_${indicator}_${interval}_${timePeriod}`;
    
    return this.getCachedData(cacheKey, async () => {
      try {
        const response = await axios.get(this.alphaVantageBaseURL, {
          params: {
            function: indicator,
            symbol: symbol.toUpperCase(),
            interval,
            time_period: timePeriod,
            series_type: 'close',
            apikey: this.alphaVantageAPIKey
          },
          timeout: 15000
        });

        if (response.data['Error Message']) {
          throw new AppError('Failed to fetch indicator data', 500, 'API_ERROR');
        }

        const data = response.data[`Technical Analysis: ${indicator}`];
        if (!data) {
          throw new AppError('No indicator data available', 404, 'NO_DATA');
        }

        return {
          symbol: symbol.toUpperCase(),
          indicator,
          interval,
          timePeriod,
          data: Object.entries(data).map(([date, values]) => ({
            date,
            value: parseFloat(values[indicator])
          })).sort((a, b) => new Date(a.date) - new Date(b.date))
        };
      } catch (error) {
        throw new AppError('Failed to fetch indicator data', 500, 'API_ERROR');
      }
    });
  }

  // Get company profile using Finnhub API
  async getCompanyProfile(symbol) {
    if (!this.finnhubAPIKey) {
      throw new AppError('Finnhub API key not configured', 500, 'API_CONFIG_ERROR');
    }

    const cacheKey = `profile_${symbol}`;
    
    return this.getCachedData(cacheKey, async () => {
      try {
        const response = await axios.get(`${this.finnhubBaseURL}/stock/profile2`, {
          params: {
            symbol: symbol.toUpperCase(),
            token: this.finnhubAPIKey
          },
          timeout: 10000
        });

        if (!response.data.name) {
          throw new AppError('Company profile not found', 404, 'PROFILE_NOT_FOUND');
        }

        return {
          symbol: response.data.ticker,
          name: response.data.name,
          exchange: response.data.exchange,
          industry: response.data.finnhubIndustry,
          marketCap: response.data.marketCapitalization,
          shareOutstanding: response.data.shareOutstanding,
          weburl: response.data.weburl,
          logo: response.data.logo,
          phone: response.data.phone,
          country: response.data.country,
          currency: response.data.currency
        };
      } catch (error) {
        throw new AppError('Failed to fetch company profile', 500, 'API_ERROR');
      }
    });
  }

  // Get news for a stock using Finnhub API
  async getStockNews(symbol, from = null, to = null) {
    if (!this.finnhubAPIKey) {
      throw new AppError('Finnhub API key not configured', 500, 'API_CONFIG_ERROR');
    }

    const cacheKey = `news_${symbol}_${from}_${to}`;
    
    return this.getCachedData(cacheKey, async () => {
      try {
        const params = {
          q: symbol.toUpperCase(),
          token: this.finnhubAPIKey
        };

        if (from) params.from = from;
        if (to) params.to = to;

        const response = await axios.get(`${this.finnhubBaseURL}/company-news`, {
          params,
          timeout: 10000
        });

        return response.data.slice(0, 20).map(article => ({
          id: article.id,
          headline: article.headline,
          summary: article.summary,
          url: article.url,
          image: article.image,
          source: article.source,
          publishedAt: new Date(article.datetime * 1000)
        }));
      } catch (error) {
        throw new AppError('Failed to fetch news', 500, 'API_ERROR');
      }
    });
  }

  // Get market data (gainers, losers, etc.)
  async getMarketData() {
    if (!this.finnhubAPIKey) {
      throw new AppError('Finnhub API key not configured', 500, 'API_CONFIG_ERROR');
    }

    const cacheKey = 'market_data';
    
    return this.getCachedData(cacheKey, async () => {
      try {
        const response = await axios.get(`${this.finnhubBaseURL}/stock/symbol`, {
          params: {
            exchange: 'US',
            token: this.finnhubAPIKey
          },
          timeout: 15000
        });

        // Get quotes for top stocks
        const topStocks = response.data.slice(0, 50);
        const quotes = await Promise.all(
          topStocks.map(stock => this.getStockQuote(stock.symbol).catch(() => null))
        );

        const validQuotes = quotes.filter(quote => quote !== null);
        
        return {
          gainers: validQuotes
            .filter(quote => quote.changePercent > 0)
            .sort((a, b) => b.changePercent - a.changePercent)
            .slice(0, 10),
          losers: validQuotes
            .filter(quote => quote.changePercent < 0)
            .sort((a, b) => a.changePercent - b.changePercent)
            .slice(0, 10),
          mostActive: validQuotes
            .sort((a, b) => b.volume - a.volume)
            .slice(0, 10)
        };
      } catch (error) {
        throw new AppError('Failed to fetch market data', 500, 'API_ERROR');
      }
    });
  }

  // Helper method to get timestamp from period
  getTimeFromPeriod(period) {
    const now = Math.floor(Date.now() / 1000);
    const day = 24 * 60 * 60;
    
    switch (period) {
      case '1d': return now - day;
      case '5d': return now - (5 * day);
      case '1m': return now - (30 * day);
      case '3m': return now - (90 * day);
      case '6m': return now - (180 * day);
      case '1y': return now - (365 * day);
      case '2y': return now - (2 * 365 * day);
      case '5y': return now - (5 * 365 * day);
      default: return now - day;
    }
  }

  // Clear cache
  clearCache() {
    this.cache.clear();
  }

  // Get cache stats
  getCacheStats() {
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys())
    };
  }
}

// Create singleton instance
const stockAPIService = new StockAPIService();

// Export individual functions for convenience
module.exports = {
  getStockQuote: (symbol) => stockAPIService.getStockQuote(symbol),
  searchStocks: (query, limit) => stockAPIService.searchStocks(query, limit),
  getStockChart: (symbol, period, interval) => stockAPIService.getStockChart(symbol, period, interval),
  getTechnicalIndicators: (symbol, indicator, interval, timePeriod) => 
    stockAPIService.getTechnicalIndicators(symbol, indicator, interval, timePeriod),
  getCompanyProfile: (symbol) => stockAPIService.getCompanyProfile(symbol),
  getStockNews: (symbol, from, to) => stockAPIService.getStockNews(symbol, from, to),
  getMarketData: () => stockAPIService.getMarketData(),
  clearCache: () => stockAPIService.clearCache(),
  getCacheStats: () => stockAPIService.getCacheStats()
}; 