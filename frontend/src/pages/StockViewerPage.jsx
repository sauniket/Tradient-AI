import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import Card from '../components/Card';
import Loader from '../components/Loader';
import { stocksAPI } from '../api/stocks';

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
        stocksAPI.getProfile(symbol).catch(() => null), // Profile might not be available
      ]);

      setSelectedStock({
        quote: quoteResponse.data.data.quote,
        profile: profileResponse?.data?.data?.profile || null,
      });
    } catch (err) {
      setError('Failed to fetch stock data');
      setSelectedStock(null);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);

  const formatPercentage = (value) =>
    `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;

  return (
    <>
      <Navbar />
      <div className="max-w-6xl mx-auto my-8 px-4">
        <h1 className="text-3xl font-bold mb-6 text-brand-primary">Stock Viewer</h1>

        {/* Search Section */}
        <Card title="Search Stocks">
          <div className="space-y-4">
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Enter stock symbol or company name (e.g., AAPL, Apple)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                className="flex-grow rounded border border-dark-border bg-dark-bg px-4 py-2 text-dark-text focus:outline-none focus:ring-2 focus:ring-brand-primary"
              />
              <button
                onClick={handleSearch}
                disabled={loading}
                className="bg-brand-primary hover:bg-brand-primary-dark disabled:opacity-50 px-6 rounded text-white font-semibold transition"
              >
                {loading ? 'Searching...' : 'Search'}
              </button>
            </div>

            {error && (
              <div className="text-red-400 font-semibold">{error}</div>
            )}

            {searchResults.length > 0 && (
              <div>
                <h4 className="font-semibold mb-2 text-dark-subtext">
                  Search Results:
                </h4>
                <div className="max-h-64 overflow-y-auto border border-dark-border rounded bg-dark-card">
                  {searchResults.map((stock) => (
                    <button
                      key={stock.symbol}
                      onClick={() => handleStockSelect(stock.symbol)}
                      className="w-full text-left px-4 py-3 border-b border-dark-border last:border-0 hover:bg-dark-bg flex justify-between items-center cursor-pointer transition"
                    >
                      <span className="font-mono font-semibold text-brand-primary w-20">
                        {stock.symbol}
                      </span>
                      <span className="flex-grow px-4 truncate">{stock.name}</span>
                      <span className="text-dark-subtext w-28 text-right">
                        {stock.exchange}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Card>

        {/* Stock Details */}
        {selectedStock && (
          <Card title={`${selectedStock.quote.symbol} - Stock Details`} className="mt-8">
            {loading ? (
              <Loader />
            ) : (
              <div className="space-y-8">
                {/* Quote Information */}
                <section>
                  <h3 className="text-xl font-semibold mb-4">Current Quote</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-dark-text">
                    {[
                      { label: 'Price', value: formatCurrency(selectedStock.quote.price) },
                      {
                        label: 'Change',
                        value: (
                          <span
                            className={
                              selectedStock.quote.change >= 0
                                ? 'text-green-400 font-semibold'
                                : 'text-red-500 font-semibold'
                            }
                          >
                            {formatCurrency(selectedStock.quote.change)} (
                            {formatPercentage(selectedStock.quote.changePercent)})
                          </span>
                        ),
                      },
                      {
                        label: 'Volume',
                        value: selectedStock.quote.volume?.toLocaleString() || 'N/A',
                      },
                      { label: 'High', value: formatCurrency(selectedStock.quote.high) },
                      { label: 'Low', value: formatCurrency(selectedStock.quote.low) },
                      { label: 'Open', value: formatCurrency(selectedStock.quote.open) },
                    ].map(({ label, value }) => (
                      <div
                        key={label}
                        className="flex justify-between bg-dark-card p-4 rounded shadow-sm"
                      >
                        <span className="font-semibold">{label}:</span>
                        <span>{value}</span>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Company Profile */}
                {selectedStock.profile && (
                  <section>
                    <h3 className="text-xl font-semibold mb-4">Company Profile</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-dark-text">
                      <div className="flex justify-between bg-dark-card p-4 rounded shadow-sm">
                        <span className="font-semibold">Company:</span>
                        <span>{selectedStock.profile.name}</span>
                      </div>
                      <div className="flex justify-between bg-dark-card p-4 rounded shadow-sm">
                        <span className="font-semibold">Exchange:</span>
                        <span>{selectedStock.profile.exchange}</span>
                      </div>
                      <div className="flex justify-between bg-dark-card p-4 rounded shadow-sm">
                        <span className="font-semibold">Industry:</span>
                        <span>{selectedStock.profile.industry}</span>
                      </div>
                      <div className="flex justify-between bg-dark-card p-4 rounded shadow-sm">
                        <span className="font-semibold">Market Cap:</span>
                        <span>
                          {selectedStock.profile.marketCap
                            ? `$${(selectedStock.profile.marketCap / 1e9).toFixed(2)}B`
                            : 'N/A'}
                        </span>
                      </div>
                    </div>
                  </section>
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
