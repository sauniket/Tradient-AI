import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import Card from '../components/Card';
import Loader from '../components/Loader';
import { stocksAPI } from '../api/stocks';
import styles from '../styles/StockViewer.module.css';

function StockViewerPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [selectedStock, setSelectedStock] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    
    setLoading(true);
    setError('');
    
    try {
      const response = await stocksAPI.searchStocks(searchQuery);
      setSearchResults(response.data.data.stocks);
    } catch (err) {
      setError('Failed to search stocks');
      setSearchResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handleStockSelect = async (symbol) => {
    setLoading(true);
    setError('');
    
    try {
      const [quoteResponse, profileResponse] = await Promise.all([
        stocksAPI.getQuote(symbol),
        stocksAPI.getProfile(symbol).catch(() => null) // Profile might not be available
      ]);
      
      setSelectedStock({
        quote: quoteResponse.data.data.quote,
        profile: profileResponse?.data?.data?.profile || null
      });
    } catch (err) {
      setError('Failed to fetch stock data');
      setSelectedStock(null);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatPercentage = (value) => {
    return `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;
  };

  return (
    <>
      <Navbar />
      <div style={{ maxWidth: 1200, margin: '2rem auto', padding: '1rem' }}>
        <h1>Stock Viewer</h1>
        
        {/* Search Section */}
        <Card title="Search Stocks">
          <div className={styles.searchSection}>
            <div className={styles.searchInput}>
              <input
                type="text"
                placeholder="Enter stock symbol or company name (e.g., AAPL, Apple)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              />
              <button onClick={handleSearch} disabled={loading}>
                {loading ? 'Searching...' : 'Search'}
              </button>
            </div>
            
            {error && <div className={styles.error}>{error}</div>}
            
            {searchResults.length > 0 && (
              <div className={styles.searchResults}>
                <h4>Search Results:</h4>
                <div className={styles.resultsList}>
                  {searchResults.map((stock) => (
                    <div
                      key={stock.symbol}
                      className={styles.resultItem}
                      onClick={() => handleStockSelect(stock.symbol)}
                    >
                      <div className={styles.symbol}>{stock.symbol}</div>
                      <div className={styles.name}>{stock.name}</div>
                      <div className={styles.exchange}>{stock.exchange}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Card>

        {/* Stock Details */}
        {selectedStock && (
          <Card title={`${selectedStock.quote.symbol} - Stock Details`}>
            {loading ? (
              <Loader />
            ) : (
              <div className={styles.stockDetails}>
                {/* Quote Information */}
                <div className={styles.quoteSection}>
                  <h3>Current Quote</h3>
                  <div className={styles.quoteGrid}>
                    <div className={styles.quoteItem}>
                      <span className={styles.label}>Price:</span>
                      <span className={styles.value}>{formatCurrency(selectedStock.quote.price)}</span>
                    </div>
                    <div className={styles.quoteItem}>
                      <span className={styles.label}>Change:</span>
                      <span className={`${styles.value} ${selectedStock.quote.change >= 0 ? styles.positive : styles.negative}`}>
                        {formatCurrency(selectedStock.quote.change)} ({formatPercentage(selectedStock.quote.changePercent)})
                      </span>
                    </div>
                    <div className={styles.quoteItem}>
                      <span className={styles.label}>Volume:</span>
                      <span className={styles.value}>{selectedStock.quote.volume?.toLocaleString() || 'N/A'}</span>
                    </div>
                    <div className={styles.quoteItem}>
                      <span className={styles.label}>High:</span>
                      <span className={styles.value}>{formatCurrency(selectedStock.quote.high)}</span>
                    </div>
                    <div className={styles.quoteItem}>
                      <span className={styles.label}>Low:</span>
                      <span className={styles.value}>{formatCurrency(selectedStock.quote.low)}</span>
                    </div>
                    <div className={styles.quoteItem}>
                      <span className={styles.label}>Open:</span>
                      <span className={styles.value}>{formatCurrency(selectedStock.quote.open)}</span>
                    </div>
                  </div>
                </div>

                {/* Company Profile */}
                {selectedStock.profile && (
                  <div className={styles.profileSection}>
                    <h3>Company Profile</h3>
                    <div className={styles.profileGrid}>
                      <div className={styles.profileItem}>
                        <span className={styles.label}>Company:</span>
                        <span className={styles.value}>{selectedStock.profile.name}</span>
                      </div>
                      <div className={styles.profileItem}>
                        <span className={styles.label}>Exchange:</span>
                        <span className={styles.value}>{selectedStock.profile.exchange}</span>
                      </div>
                      <div className={styles.profileItem}>
                        <span className={styles.label}>Industry:</span>
                        <span className={styles.value}>{selectedStock.profile.industry}</span>
                      </div>
                      <div className={styles.profileItem}>
                        <span className={styles.label}>Market Cap:</span>
                        <span className={styles.value}>
                          {selectedStock.profile.marketCap ? 
                            `$${(selectedStock.profile.marketCap / 1e9).toFixed(2)}B` : 'N/A'
                          }
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </Card>
        )}
      </div>
    </>
  );
}

export default StockViewerPage; 