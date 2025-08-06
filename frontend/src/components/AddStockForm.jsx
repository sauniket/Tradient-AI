import React, { useState } from 'react';
import styles from '../styles/AddStockForm.module.css';

function AddStockForm({ onAddStock, onCancel }) {
  const [formData, setFormData] = useState({
    symbol: '',
    quantity: '',
    buyPrice: '',
    notes: ''
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    const result = await onAddStock({
      ...formData,
      quantity: parseInt(formData.quantity),
      buyPrice: parseFloat(formData.buyPrice)
    });
    
    if (result.success) {
      setFormData({ symbol: '', quantity: '', buyPrice: '', notes: '' });
      onCancel();
    }
    
    setLoading(false);
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <h3>Add Stock to Portfolio</h3>
      
      <div className={styles.inputGroup}>
        <label>Symbol *</label>
        <input
          type="text"
          name="symbol"
          value={formData.symbol}
          onChange={handleChange}
          placeholder="e.g., AAPL"
          required
        />
      </div>

      <div className={styles.inputGroup}>
        <label>Quantity *</label>
        <input
          type="number"
          name="quantity"
          value={formData.quantity}
          onChange={handleChange}
          placeholder="e.g., 10"
          min="1"
          required
        />
      </div>

      <div className={styles.inputGroup}>
        <label>Buy Price *</label>
        <input
          type="number"
          name="buyPrice"
          value={formData.buyPrice}
          onChange={handleChange}
          placeholder="e.g., 150.00"
          step="0.01"
          min="0"
          required
        />
      </div>

      <div className={styles.inputGroup}>
        <label>Notes</label>
        <textarea
          name="notes"
          value={formData.notes}
          onChange={handleChange}
          placeholder="Optional notes about this investment"
          rows="3"
        />
      </div>

      <div className={styles.buttons}>
        <button type="button" onClick={onCancel} disabled={loading}>
          Cancel
        </button>
        <button type="submit" disabled={loading}>
          {loading ? 'Adding...' : 'Add Stock'}
        </button>
      </div>
    </form>
  );
}

export default AddStockForm; 