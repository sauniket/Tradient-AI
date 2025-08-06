import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Card from '../components/Card';
import Loader from '../components/Loader';
import api from '../api/axios';
import styles from '../styles/Rules.module.css';

function RulesPage() {
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newRule, setNewRule] = useState({
    name: '',
    symbol: '',
    condition: 'PRICE_ABOVE',
    value: '',
    action: 'BUY',
    quantity: 1,
    enabled: true
  });

  useEffect(() => {
    fetchRules();
  }, []);

  const fetchRules = async () => {
    try {
      setLoading(true);
      const response = await api.get('/rules');
      setRules(response.data.data.rules);
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to fetch rules');
    } finally {
      setLoading(false);
    }
  };

  const addRule = async (ruleData) => {
    try {
      const response = await api.post('/rules', ruleData);
      const newRule = response.data.data.rule;
      setRules(prev => [newRule, ...prev]);
      setShowAddForm(false);
      setNewRule({
        name: '',
        symbol: '',
        condition: 'PRICE_ABOVE',
        value: '',
        action: 'BUY',
        quantity: 1,
        enabled: true
      });
      return { success: true };
    } catch (err) {
      return { 
        success: false, 
        error: err.response?.data?.error?.message || 'Failed to add rule' 
      };
    }
  };

  const toggleRule = async (ruleId, enabled) => {
    try {
      await api.patch(`/rules/${ruleId}`, { enabled });
      setRules(prev => prev.map(rule => 
        rule._id === ruleId ? { ...rule, enabled } : rule
      ));
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to update rule');
    }
  };

  const deleteRule = async (ruleId) => {
    try {
      await api.delete(`/rules/${ruleId}`);
      setRules(prev => prev.filter(rule => rule._id !== ruleId));
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to delete rule');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await addRule(newRule);
    if (!result.success) {
      setError(result.error);
    }
  };

  const getConditionText = (condition) => {
    const conditions = {
      'PRICE_ABOVE': 'Price Above',
      'PRICE_BELOW': 'Price Below',
      'PRICE_CHANGE_ABOVE': 'Price Change Above',
      'PRICE_CHANGE_BELOW': 'Price Change Below',
      'VOLUME_ABOVE': 'Volume Above',
      'RSI_ABOVE': 'RSI Above',
      'RSI_BELOW': 'RSI Below'
    };
    return conditions[condition] || condition;
  };

  const getActionColor = (action) => {
    return action === 'BUY' ? '#10b981' : '#ef4444';
  };

  if (loading && rules.length === 0) {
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
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <div>
            <h1>Trading Rules</h1>
            <p style={{ color: '#6b7280' }}>
              Set up automated trading rules based on market conditions.
            </p>
          </div>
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
            Add Rule
          </button>
        </div>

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

        {/* Add Rule Form */}
        {showAddForm && (
          <Card title="Add New Rule">
            <form onSubmit={handleSubmit} className={styles.ruleForm}>
              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label>Rule Name</label>
                  <input
                    type="text"
                    value={newRule.name}
                    onChange={(e) => setNewRule({...newRule, name: e.target.value})}
                    required
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Stock Symbol</label>
                  <input
                    type="text"
                    value={newRule.symbol}
                    onChange={(e) => setNewRule({...newRule, symbol: e.target.value.toUpperCase()})}
                    placeholder="e.g., AAPL"
                    required
                  />
                </div>
              </div>

              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label>Condition</label>
                  <select
                    value={newRule.condition}
                    onChange={(e) => setNewRule({...newRule, condition: e.target.value})}
                  >
                    <option value="PRICE_ABOVE">Price Above</option>
                    <option value="PRICE_BELOW">Price Below</option>
                    <option value="PRICE_CHANGE_ABOVE">Price Change Above</option>
                    <option value="PRICE_CHANGE_BELOW">Price Change Below</option>
                    <option value="VOLUME_ABOVE">Volume Above</option>
                    <option value="RSI_ABOVE">RSI Above</option>
                    <option value="RSI_BELOW">RSI Below</option>
                  </select>
                </div>
                <div className={styles.formGroup}>
                  <label>Value</label>
                  <input
                    type="number"
                    step="0.01"
                    value={newRule.value}
                    onChange={(e) => setNewRule({...newRule, value: e.target.value})}
                    required
                  />
                </div>
              </div>

              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label>Action</label>
                  <select
                    value={newRule.action}
                    onChange={(e) => setNewRule({...newRule, action: e.target.value})}
                  >
                    <option value="BUY">Buy</option>
                    <option value="SELL">Sell</option>
                  </select>
                </div>
                <div className={styles.formGroup}>
                  <label>Quantity</label>
                  <input
                    type="number"
                    min="1"
                    value={newRule.quantity}
                    onChange={(e) => setNewRule({...newRule, quantity: parseInt(e.target.value)})}
                    required
                  />
                </div>
              </div>

              <div className={styles.formActions}>
                <button type="submit" className={styles.submitBtn}>
                  Create Rule
                </button>
                <button 
                  type="button" 
                  onClick={() => setShowAddForm(false)}
                  className={styles.cancelBtn}
                >
                  Cancel
                </button>
              </div>
            </form>
          </Card>
        )}

        {/* Rules List */}
        <Card title="Your Trading Rules">
          {rules.length > 0 ? (
            <div className={styles.rulesGrid}>
              {rules.map((rule) => (
                <div key={rule._id} className={styles.ruleCard}>
                  <div className={styles.ruleHeader}>
                    <h3>{rule.name}</h3>
                    <div className={styles.ruleStatus}>
                      <span 
                        className={styles.status}
                        style={{ backgroundColor: rule.enabled ? '#10b981' : '#6b7280' }}
                      >
                        {rule.enabled ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </div>
                  
                  <div className={styles.ruleDetails}>
                    <div className={styles.detail}>
                      <span className={styles.label}>Symbol:</span>
                      <span className={styles.value}>{rule.symbol}</span>
                    </div>
                    
                    <div className={styles.detail}>
                      <span className={styles.label}>Condition:</span>
                      <span className={styles.value}>
                        {getConditionText(rule.condition)} {rule.value}
                      </span>
                    </div>
                    
                    <div className={styles.detail}>
                      <span className={styles.label}>Action:</span>
                      <span 
                        className={styles.value}
                        style={{ color: getActionColor(rule.action) }}
                      >
                        {rule.action} {rule.quantity} shares
                      </span>
                    </div>
                    
                    <div className={styles.detail}>
                      <span className={styles.label}>Executions:</span>
                      <span className={styles.value}>{rule.executionCount || 0}</span>
                    </div>
                  </div>
                  
                  <div className={styles.ruleActions}>
                    <button 
                      onClick={() => toggleRule(rule._id, !rule.enabled)}
                      className={styles.toggleBtn}
                      style={{ 
                        backgroundColor: rule.enabled ? '#ef4444' : '#10b981' 
                      }}
                    >
                      {rule.enabled ? 'Disable' : 'Enable'}
                    </button>
                    <button 
                      onClick={() => deleteRule(rule._id)}
                      className={styles.deleteBtn}
                    >
                      Delete
                    </button>
                  </div>
                  
                  <div className={styles.ruleFooter}>
                    <small>Created: {new Date(rule.createdAt).toLocaleDateString()}</small>
                    {rule.lastExecuted && (
                      <small>Last executed: {new Date(rule.lastExecuted).toLocaleDateString()}</small>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p>No trading rules set up yet. Create your first rule to get started!</p>
          )}
        </Card>
      </div>
    </>
  );
}

export default RulesPage; 