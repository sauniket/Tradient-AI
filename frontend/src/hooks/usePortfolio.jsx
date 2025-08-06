import { useState, useEffect } from 'react';
import { portfolioAPI } from '../api/portfolio';

export function usePortfolio() {
  const [portfolio, setPortfolio] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchPortfolio = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await portfolioAPI.getPortfolio();
      setPortfolio(response.data.data.portfolio);
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to fetch portfolio');
    } finally {
      setLoading(false);
    }
  };

  const addStock = async (stockData) => {
    try {
      await portfolioAPI.addStock(stockData);
      await fetchPortfolio(); // Refresh portfolio
      return { success: true };
    } catch (err) {
      return { 
        success: false, 
        error: err.response?.data?.error?.message || 'Failed to add stock' 
      };
    }
  };

  const removeStock = async (symbol, quantity) => {
    try {
      await portfolioAPI.removeStock(symbol, quantity);
      await fetchPortfolio(); // Refresh portfolio
      return { success: true };
    } catch (err) {
      return { 
        success: false, 
        error: err.response?.data?.error?.message || 'Failed to remove stock' 
      };
    }
  };

  useEffect(() => {
    fetchPortfolio();
  }, []);

  return {
    portfolio,
    loading,
    error,
    fetchPortfolio,
    addStock,
    removeStock
  };
} 