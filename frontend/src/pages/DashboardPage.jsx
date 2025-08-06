import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Card from '../components/Card';
import Loader from '../components/Loader';
import { useAuth } from '../contexts/AuthContext';
import api from '../api/axios';
import styles from '../styles/Dashboard.module.css';

function DashboardPage() {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [portfolioRes, predictionsRes, rulesRes] = await Promise.all([
        api.get('/portfolio'),
        api.get('/predictions?limit=5'),
        api.get('/rules?limit=5')
      ]);

      setDashboardData({
        portfolio: portfolioRes.data.data.portfolio,
        recentPredictions: predictionsRes.data.data.predictions,
        activeRules: rulesRes.data.data.rules
      });
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to load dashboard data');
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

  const getStatusColor = (value) => {
    return value >= 0 ? '#10b981' : '#ef4444';
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <Loader />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className={styles.dashboard}>
        {/* Welcome Section */}
        <div className={styles.welcomeSection}>
          <h1>Welcome back, {user?.firstName}! 👋</h1>
          <p className={styles.subtitle}>
            Here's what's happening with your portfolio today
          </p>
        </div>

        {error && (
          <div className={styles.errorAlert}>
            {error}
          </div>
        )}

        {/* Portfolio Overview */}
        {dashboardData?.portfolio && (
          <Card title="Portfolio Overview" className={styles.portfolioCard}>
            <div className={styles.portfolioGrid}>
              <div className={styles.portfolioMetric}>
                <span className={styles.metricLabel}>Total Value</span>
                <span className={styles.metricValue}>
                  {formatCurrency(dashboardData.portfolio.totalValue)}
                </span>
              </div>
              <div className={styles.portfolioMetric}>
                <span className={styles.metricLabel}>Today's P&L</span>
                <span 
                  className={styles.metricValue}
                  style={{ color: getStatusColor(dashboardData.portfolio.totalPnL) }}
                >
                  {formatCurrency(dashboardData.portfolio.totalPnL)} 
                  ({formatPercentage(dashboardData.portfolio.totalPnLPercentage)})
                </span>
              </div>
              <div className={styles.portfolioMetric}>
                <span className={styles.metricLabel}>Holdings</span>
                <span className={styles.metricValue}>
                  {dashboardData.portfolio.stocks?.length || 0} stocks
                </span>
              </div>
              <div className={styles.portfolioMetric}>
                <span className={styles.metricLabel}>Best Performer</span>
                <span className={styles.metricValue}>
                  {dashboardData.portfolio.stocks?.length > 0 
                    ? dashboardData.portfolio.stocks.reduce((best, stock) => 
                        stock.pnLPercentage > best.pnLPercentage ? stock : best
                      ).symbol
                    : 'N/A'
                  }
                </span>
              </div>
            </div>
          </Card>
        )}

        {/* Quick Actions */}
        <Card title="Quick Actions" className={styles.actionsCard}>
          <div className={styles.actionsGrid}>
            <button className={styles.actionButton}>
              <span className={styles.actionIcon}>📈</span>
              <span>Add Stock</span>
            </button>
            <button className={styles.actionButton}>
              <span className={styles.actionIcon}>🤖</span>
              <span>Generate Prediction</span>
            </button>
            <button className={styles.actionButton}>
              <span className={styles.actionIcon}>⚙️</span>
              <span>Create Rule</span>
            </button>
            <button className={styles.actionButton}>
              <span className={styles.actionIcon}>📊</span>
              <span>View Analytics</span>
            </button>
          </div>
        </Card>

        <div className={styles.dashboardGrid}>
          {/* Recent Predictions */}
          <Card title="Recent Predictions" className={styles.predictionsCard}>
            {dashboardData?.recentPredictions?.length > 0 ? (
              <div className={styles.predictionsList}>
                {dashboardData.recentPredictions.slice(0, 3).map((prediction) => (
                  <div key={prediction._id} className={styles.predictionItem}>
                    <div className={styles.predictionHeader}>
                      <span className={styles.predictionSymbol}>{prediction.symbol}</span>
                      <span 
                        className={styles.predictionType}
                        style={{ 
                          backgroundColor: prediction.prediction === 'BUY' ? '#10b981' : 
                                       prediction.prediction === 'SELL' ? '#ef4444' : '#6b7280'
                        }}
                      >
                        {prediction.prediction}
                      </span>
                    </div>
                    <div className={styles.predictionDetails}>
                      <span>Confidence: {prediction.confidence}%</span>
                      <span>Expected: {formatPercentage(prediction.expectedReturn)}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className={styles.emptyState}>No predictions yet. Generate your first prediction!</p>
            )}
          </Card>

          {/* Active Rules */}
          <Card title="Active Trading Rules" className={styles.rulesCard}>
            {dashboardData?.activeRules?.length > 0 ? (
              <div className={styles.rulesList}>
                {dashboardData.activeRules.slice(0, 3).map((rule) => (
                  <div key={rule._id} className={styles.ruleItem}>
                    <div className={styles.ruleHeader}>
                      <span className={styles.ruleName}>{rule.name}</span>
                      <span 
                        className={styles.ruleStatus}
                        style={{ backgroundColor: rule.enabled ? '#10b981' : '#6b7280' }}
                      >
                        {rule.enabled ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    <div className={styles.ruleDetails}>
                      <span>{rule.symbol} • {rule.condition}</span>
                      <span>Executions: {rule.executionCount || 0}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className={styles.emptyState}>No trading rules set up. Create your first rule!</p>
            )}
          </Card>
        </div>

        {/* Market Overview */}
        <Card title="Market Overview" className={styles.marketCard}>
          <div className={styles.marketGrid}>
            <div className={styles.marketMetric}>
              <span className={styles.marketLabel}>S&P 500</span>
              <span className={styles.marketValue}>4,567.89</span>
              <span className={styles.marketChange} style={{ color: '#10b981' }}>+0.45%</span>
            </div>
            <div className={styles.marketMetric}>
              <span className={styles.marketLabel}>NASDAQ</span>
              <span className={styles.marketValue}>14,234.56</span>
              <span className={styles.marketChange} style={{ color: '#ef4444' }}>-0.23%</span>
            </div>
            <div className={styles.marketMetric}>
              <span className={styles.marketLabel}>DOW</span>
              <span className={styles.marketValue}>34,567.12</span>
              <span className={styles.marketChange} style={{ color: '#10b981' }}>+0.12%</span>
            </div>
          </div>
        </Card>
      </div>
    </>
  );
}

export default DashboardPage; 