import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import Card from '../components/Card';
import Loader from '../components/Loader';
import AddStockForm from '../components/AddStockForm';
import { usePortfolio } from '../hooks/usePortfolio';
import styles from '../styles/Portfolio.module.css';

function PortfolioPage() {
  const { portfolio, loading, error, addStock, removeStock } = usePortfolio();
  const [showAddForm, setShowAddForm] = useState(false);

  const formatCurrency = (amount) => {
    if (amount === null || amount === undefined) return '$0.00';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatPercentage = (value) => {
    if (value === null || value === undefined) return '0.00%';
    return `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <Loader />
      </>
    );
  }

  if (error) {
    return (
      <>
        <Navbar />
        <div style={{ maxWidth: 900, margin: '2rem auto', padding: '1rem' }}>
          <div style={{ color: 'red', textAlign: 'center' }}>{error}</div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div style={{ maxWidth: 1200, margin: '2rem auto', padding: '1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <h1>Portfolio</h1>
          <button 
            onClick={() => setShowAddForm(true)}
            style={{
              background: '#3a86ff',
              color: '#fff',
              border: 'none',
              padding: '0.75rem 1.5rem',
              borderRadius: '6px',
              cursor: 'pointer'
            }}
          >
            Add Stock
          </button>
        </div>

        {showAddForm && (
          <div style={{ marginBottom: '2rem' }}>
            <AddStockForm 
              onAddStock={addStock}
              onCancel={() => setShowAddForm(false)}
            />
          </div>
        )}

        {portfolio && (
          <>
            {/* Portfolio Summary */}
            <Card title="Portfolio Summary">
              <div className={styles.summary}>
                <div className={styles.summaryItem}>
                  <span className={styles.label}>Total Value:</span>
                  <span className={styles.value}>{formatCurrency(portfolio.totalValue)}</span>
                </div>
                <div className={styles.summaryItem}>
                  <span className={styles.label}>Total Cost:</span>
                  <span className={styles.value}>{formatCurrency(portfolio.totalCost)}</span>
                </div>
                <div className={styles.summaryItem}>
                  <span className={styles.label}>Total P&L:</span>
                  <span className={`${styles.value} ${(portfolio.totalPnL || 0) >= 0 ? styles.positive : styles.negative}`}>
                    {formatCurrency(portfolio.totalPnL)} ({formatPercentage(portfolio.totalPnLPercentage)})
                  </span>
                </div>
              </div>
            </Card>

            {/* Portfolio Holdings */}
            <Card title="Holdings">
              {portfolio.stocks && portfolio.stocks.length > 0 ? (
                <div className={styles.holdings}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th>Symbol</th>
                        <th>Quantity</th>
                        <th>Buy Price</th>
                        <th>Current Price</th>
                        <th>Current Value</th>
                        <th>P&L</th>
                        <th>P&L %</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {portfolio.stocks.map((stock) => (
                        <tr key={stock.symbol}>
                          <td><strong>{stock.symbol}</strong></td>
                          <td>{stock.quantity || 0}</td>
                          <td>{formatCurrency(stock.buyPrice)}</td>
                          <td>{formatCurrency(stock.currentPrice)}</td>
                          <td>{formatCurrency(stock.currentValue)}</td>
                          <td className={(stock.pnL || 0) >= 0 ? styles.positive : styles.negative}>
                            {formatCurrency(stock.pnL)}
                          </td>
                          <td className={(stock.pnLPercentage || 0) >= 0 ? styles.positive : styles.negative}>
                            {formatPercentage(stock.pnLPercentage)}
                          </td>
                          <td>
                            <button 
                              onClick={() => removeStock(stock.symbol, stock.quantity)}
                              style={{
                                background: '#e63946',
                                color: '#fff',
                                border: 'none',
                                padding: '0.25rem 0.5rem',
                                borderRadius: '4px',
                                cursor: 'pointer',
                                fontSize: '0.8rem'
                              }}
                            >
                              Remove
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p>No stocks in your portfolio yet. Add your first stock to get started!</p>
              )}
            </Card>
          </>
        )}
      </div>
    </>
  );
}

export default PortfolioPage; 