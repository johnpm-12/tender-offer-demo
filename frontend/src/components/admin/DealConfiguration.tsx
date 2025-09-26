import React, { useState } from 'react';
import { dealAPI } from '../../services/api';
import { Deal } from '../../types';

interface DealConfigurationProps {
  onDealCreated: (deal: Deal) => void;
}

const DealConfiguration: React.FC<DealConfigurationProps> = ({ onDealCreated }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    launchDate: '',
    closeDate: '',
    pricingMechanism: 'fixed',
    pricePerShare: '',
    tokenSupplyCap: ''
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const dealData = {
        ...formData,
        pricePerShare: parseFloat(formData.pricePerShare) || 0,
        tokenSupplyCap: parseInt(formData.tokenSupplyCap) || 0
      };

      const response = await dealAPI.createDeal(dealData);
      onDealCreated(response.data);
      
      // Reset form
      setFormData({
        name: '',
        description: '',
        launchDate: '',
        closeDate: '',
        pricingMechanism: 'fixed',
        pricePerShare: '',
        tokenSupplyCap: ''
      });

      alert('Deal created successfully!');
    } catch (error) {
      alert('Failed to create deal');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  return (
    <div style={styles.container}>
      <h2>Create New Tender Offer</h2>
      
      <form onSubmit={handleSubmit} style={styles.form}>
        <div style={styles.section}>
          <h3>Basic Information</h3>
          
          <div style={styles.formGroup}>
            <label style={styles.label}>Deal Name *</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              required
              style={styles.input}
              placeholder="e.g., Series B Secondary Offering"
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              style={styles.textarea}
              placeholder="Brief description of the tender offer..."
              rows={3}
            />
          </div>
        </div>

        <div style={styles.section}>
          <h3>Timeline</h3>
          
          <div style={styles.formRow}>
            <div style={styles.formGroup}>
              <label style={styles.label}>Launch Date *</label>
              <input
                type="date"
                name="launchDate"
                value={formData.launchDate}
                onChange={handleInputChange}
                required
                style={styles.input}
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Close Date *</label>
              <input
                type="date"
                name="closeDate"
                value={formData.closeDate}
                onChange={handleInputChange}
                required
                style={styles.input}
              />
            </div>
          </div>
        </div>

        <div style={styles.section}>
          <h3>Pricing & Allocation</h3>
          
          <div style={styles.formGroup}>
            <label style={styles.label}>Pricing Mechanism *</label>
            <select
              name="pricingMechanism"
              value={formData.pricingMechanism}
              onChange={handleInputChange}
              style={styles.input}
            >
              <option value="fixed">Fixed Price</option>
              <option value="nav_based">NAV Based</option>
              <option value="discount">Discount to Market</option>
            </select>
          </div>

          <div style={styles.formRow}>
            <div style={styles.formGroup}>
              <label style={styles.label}>Price per Share ($) *</label>
              <input
                type="number"
                name="pricePerShare"
                value={formData.pricePerShare}
                onChange={handleInputChange}
                required
                min="0"
                step="0.01"
                style={styles.input}
                placeholder="25.00"
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Token Supply Cap</label>
              <input
                type="number"
                name="tokenSupplyCap"
                value={formData.tokenSupplyCap}
                onChange={handleInputChange}
                min="0"
                style={styles.input}
                placeholder="1000000"
              />
            </div>
          </div>
        </div>

        <div style={styles.actions}>
          <button type="submit" disabled={loading} style={styles.submitButton}>
            {loading ? 'Creating...' : 'Create Deal'}
          </button>
        </div>
      </form>
    </div>
  );
};

const styles = {
  container: {
    backgroundColor: 'white',
    padding: '30px',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    maxWidth: '800px',
    margin: '0 auto'
  },
  form: {
    marginTop: '20px'
  },
  section: {
    marginBottom: '30px',
    padding: '20px',
    backgroundColor: '#f8f9fa',
    borderRadius: '6px'
  },
  formGroup: {
    marginBottom: '20px'
  },
  formRow: {
    display: 'flex',
    gap: '20px'
  },
  label: {
    display: 'block',
    marginBottom: '5px',
    fontWeight: 'bold',
    color: '#495057'
  },
  input: {
    width: '100%',
    padding: '10px',
    border: '1px solid #ced4da',
    borderRadius: '4px',
    fontSize: '14px'
  },
  textarea: {
    width: '100%',
    padding: '10px',
    border: '1px solid #ced4da',
    borderRadius: '4px',
    fontSize: '14px',
    resize: 'vertical' as const
  },
  actions: {
    textAlign: 'center' as const,
    marginTop: '30px'
  },
  submitButton: {
    padding: '12px 30px',
    backgroundColor: '#28a745',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '16px',
    fontWeight: 'bold'
  }
};

export default DealConfiguration;
