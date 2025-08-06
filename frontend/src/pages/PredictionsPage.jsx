import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Card from '../components/Card';
import Loader from '../components/Loader';
import api from '../api/axios';
import styles from '../styles/Predictions.module.css';

function PredictionsPage() {
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedStock, setSelectedStock] = useState('');
  const [stockSearch, setStockSearch] = useState('');

  useEffect(() => {
    fetchPredictions();
  }, []);

  const fetchPredictions = async () => {
    try {
      setLoading(true);
      const response = await api.get('/predictions');
      setPredictions(response.data.data.predictions);
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to fetch predictions');
    } finally {
      setLoading(false);
    }
  };

  const getPredictionForStock = async (symbol) => {
    try {
      setLoading(true);
      const response = await api.post('/predictions/generate', { symbol });
      const newPrediction = response.data.data.prediction;
      setPredictions(prev => [newPrediction, ...prev]);
      setSelectedStock('');
      setStockSearch('');
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to generate prediction');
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

  const getConfidenceColor = (confidence) => {
    if (confidence >= 80) return '#10b981';
    if (confidence >= 60) return '#f59e0b';
    return '#ef4444';
  };

  const getPredictionColor = (prediction) => {
    return prediction === 'BUY' ? '#10b981' : prediction === 'SELL' ? '#ef4444' : '#6b7280';
  };

  if (loading && predictions.length === 0) {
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
      <div style={{ maxWidth: 1200, margin: '2rem auto', padding: '1rem' }}>
        <h1>AI Predictions</h1>
        <p style={{ color: '#6b7280', marginBottom: '2rem' }}>
          Get AI-powered predictions for your stocks using advanced machine learning models.
        </p>

        {/* Generate New Prediction */}
        <Card title="Generate New Prediction">
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <input
              type="text"
              placeholder="Enter stock symbol (e.g., AAPL)"
              value={stockSearch}
              onChange={(e) => setStockSearch(e.target.value)}
              style={{
                flex: 1,
                padding: '0.75rem',
                border: '1px solid #d1d5db',
                borderRadius: '6px',
                fontSize: '1rem'
              }}
            />
            <button
              onClick={() => getPredictionForStock(stockSearch.toUpperCase())}
              disabled={!stockSearch.trim() || loading}
              style={{
                background: '#3a86ff',
                color: '#fff',
                border: 'none',
                padding: '0.75rem 1.5rem',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '1rem'
              }}
            >
              {loading ? 'Generating...' : 'Generate Prediction'}
            </button>
          </div>
        </Card>

        {error && (
          <div style={{ 
            background: '#fef2f2', 
            color: '#dc2626', 
            padding: '1rem', 
            borderRadius: '6px', 
            marginBottom: '1rem' 
          }}>
            {error}
          </div>
        )}

        {/* Predictions List */}
        <Card title="Recent Predictions">
          {predictions.length > 0 ? (
            <div className={styles.predictionsGrid}>
              {predictions.map((prediction) => (
                <div key={prediction._id} className={styles.predictionCard}>
                  <div className={styles.predictionHeader}>
                    <h3>{prediction.symbol}</h3>
                    <span 
                      className={styles.predictionType}
                      style={{ backgroundColor: getPredictionColor(prediction.prediction) }}
                    >
                      {prediction.prediction}
                    </span>
                  </div>
                  
                  <div className={styles.predictionDetails}>
                    <div className={styles.detail}>
                      <span className={styles.label}>Current Price:</span>
                      <span className={styles.value}>{formatCurrency(prediction.currentPrice)}</span>
                    </div>
                    
                    <div className={styles.detail}>
                      <span className={styles.label}>Predicted Price:</span>
                      <span className={styles.value}>{formatCurrency(prediction.predictedPrice)}</span>
                    </div>
                    
                    <div className={styles.detail}>
                      <span className={styles.label}>Expected Return:</span>
                      <span 
                        className={styles.value}
                        style={{ color: prediction.expectedReturn >= 0 ? '#10b981' : '#ef4444' }}
                      >
                        {formatPercentage(prediction.expectedReturn)}
                      </span>
                    </div>
                    
                    <div className={styles.detail}>
                      <span className={styles.label}>Confidence:</span>
                      <span 
                        className={styles.value}
                        style={{ color: getConfidenceColor(prediction.confidence) }}
                      >
                        {prediction.confidence}%
                      </span>
                    </div>
                    
                    <div className={styles.detail}>
                      <span className={styles.label}>Time Horizon:</span>
                      <span className={styles.value}>{prediction.timeHorizon}</span>
                    </div>
                  </div>
                  
                  <div className={styles.predictionFactors}>
                    <h4>Key Factors:</h4>
                    <ul>
                      {prediction.factors.map((factor, index) => (
                        <li key={index}>{factor}</li>
                      ))}
                    </ul>
                  </div>
                  
                  <div className={styles.predictionFooter}>
                    <small>Generated: {new Date(prediction.createdAt).toLocaleDateString()}</small>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p>No predictions available. Generate your first prediction above!</p>
          )}
        </Card>
      </div>
    </>
  );
}

export default PredictionsPage; 