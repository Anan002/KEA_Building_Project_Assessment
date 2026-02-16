'use client';
import { useState, useEffect } from 'react';
import API from '../services/api';

export default function ExpenseForm({ projectId, refresh }) {
  const [form, setForm] = useState({
    description: '',
    amount: '',
    category: 'material'
  });
  
  const [amountError, setAmountError] = useState('');
  const [isMobile, setIsMobile] = useState(false);
  const [isTablet, setIsTablet] = useState(false);

  // Check screen size for responsive layout
  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 640);
      setIsTablet(window.innerWidth >= 640 && window.innerWidth < 1024);
    };
    
    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  const validateAmount = (value) => {
    if (!value) return 'Amount is required';
    
    const numValue = parseFloat(value);
    if (isNaN(numValue)) return 'Please enter a valid number';
    if (numValue <= 0) return 'Amount must be greater than 0';
    if (numValue > 1000000000) return 'Amount is too large';
    
    return '';
  };

  const handleAmountChange = (e) => {
    const value = e.target.value;
    setForm({ ...form, amount: value });
    
    // Real-time validation
    const error = validateAmount(value);
    setAmountError(error);
  };

  const handleAmountBlur = (e) => {
    const value = e.target.value;
    const error = validateAmount(value);
    setAmountError(error);
    
    // If valid, ensure it's formatted to 2 decimal places
    if (!error && value) {
      const numValue = parseFloat(value);
      setForm({ ...form, amount: numValue.toFixed(2) });
    }
  };

  const handleAmountFocus = (e) => {
    e.target.style.borderColor = amountError ? '#e74c3c' : '#3498db';
    e.target.style.backgroundColor = 'white';
    e.target.style.boxShadow = amountError ? '0 0 0 3px rgba(231, 76, 60, 0.1)' : '0 0 0 3px rgba(52, 152, 219, 0.1)';
  };

  const handleInputFocus = (e, color = '#3498db') => {
    e.target.style.borderColor = color;
    e.target.style.backgroundColor = 'white';
    e.target.style.boxShadow = `0 0 0 3px rgba(52, 152, 219, 0.1)`;
  };

  const handleInputBlur = (e) => {
    e.target.style.borderColor = '#e2e8f0';
    e.target.style.backgroundColor = '#f8fafc';
    e.target.style.boxShadow = 'none';
  };

  const submit = async (e) => {
    e.preventDefault();
    
    // Validate before submission
    const error = validateAmount(form.amount);
    if (error) {
      setAmountError(error);
      return;
    }
    
    if (!form.description || !form.amount) return;
    
    try {
      await API.post('/expenses', { 
        ...form, 
        project_id: projectId,
        amount: parseFloat(form.amount)
      });
      
      setForm({ description: '', amount: '', category: 'material' });
      setAmountError('');
      refresh();
    } catch (err) {
      console.error('Error adding expense:', err);
      alert('Failed to add expense');
    }
  };

  // Mobile Layout
  if (isMobile) {
    return (
      <div style={{ 
        background: 'white', 
        padding: '16px', 
        borderRadius: '8px',
        marginTop: '16px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
        border: '1px solid #e2e8f0'
      }}>
        <h4 style={{ 
          marginBottom: '16px', 
          color: '#2c3e50',
          fontSize: '16px',
          fontWeight: 600
        }}>
          Add New Expense
        </h4>
        
        <form onSubmit={submit} style={{ 
          display: 'flex',
          flexDirection: 'column',
          gap: '12px'
        }}>
          {/* Description Field */}
          <div>
            <label style={{
              display: 'block',
              fontSize: '13px',
              color: '#7f8c8d',
              marginBottom: '4px',
              fontWeight: 500
            }}>
              Description
            </label>
            <input
              placeholder="e.g., Cement, Workers, etc."
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              onFocus={(e) => handleInputFocus(e)}
              onBlur={handleInputBlur}
              style={{
                width: '100%',
                padding: '12px',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                fontSize: '14px',
                outline: 'none',
                transition: 'all 0.3s',
                backgroundColor: '#f8fafc'
              }}
              required
            />
          </div>

          {/* Amount Field with Validation */}
          <div>
            <label style={{
              display: 'block',
              fontSize: '13px',
              color: '#7f8c8d',
              marginBottom: '4px',
              fontWeight: 500
            }}>
              Amount (AED) <span style={{ color: '#e74c3c' }}>*</span>
            </label>
            <input
              type="number"
              min="0.01"
              step="0.01"
              placeholder="0.00"
              value={form.amount}
              onChange={handleAmountChange}
              onBlur={handleAmountBlur}
              onFocus={handleAmountFocus}
              style={{
                width: '100%',
                padding: '12px',
                border: `1px solid ${amountError ? '#e74c3c' : '#e2e8f0'}`,
                borderRadius: '8px',
                fontSize: '14px',
                outline: 'none',
                transition: 'all 0.3s',
                backgroundColor: '#f8fafc'
              }}
              required
            />
            {amountError && (
              <p style={{ 
                color: '#e74c3c', 
                fontSize: '12px', 
                marginTop: '4px',
                marginBottom: 0
              }}>
                ⚠️ {amountError}
              </p>
            )}
            <p style={{ 
              color: '#7f8c8d', 
              fontSize: '11px', 
              marginTop: '4px',
              marginBottom: 0
            }}>
              Minimum amount: 0.01 AED
            </p>
          </div>

          {/* Category Field */}
          <div>
            <label style={{
              display: 'block',
              fontSize: '13px',
              color: '#7f8c8d',
              marginBottom: '4px',
              fontWeight: 500
            }}>
              Category
            </label>
            <select
              value={form.category}
              onChange={e => setForm({ ...form, category: e.target.value })}
              onFocus={(e) => handleInputFocus(e)}
              onBlur={handleInputBlur}
              style={{
                width: '100%',
                padding: '12px',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                fontSize: '14px',
                outline: 'none',
                backgroundColor: '#f8fafc',
                cursor: 'pointer'
              }}
            >
              <option value="material">🏗️ Material</option>
              <option value="labor">👷 Labor</option>
              <option value="other">📦 Other</option>
            </select>
          </div>

          {/* Submit Button */}
          <button 
            type="submit"
            disabled={!!amountError || !form.amount || !form.description}
            style={{
              width: '100%',
              backgroundColor: (!amountError && form.amount && form.description) ? '#3498db' : '#bdc3c7',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              padding: '14px',
              fontSize: '15px',
              fontWeight: 600,
              cursor: (!amountError && form.amount && form.description) ? 'pointer' : 'not-allowed',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              transition: 'all 0.3s',
              marginTop: '8px',
              opacity: (!amountError && form.amount && form.description) ? 1 : 0.7
            }}
            onMouseEnter={(e) => {
              if (!amountError && form.amount && form.description) {
                e.target.style.backgroundColor = '#2980b9';
                e.target.style.transform = 'translateY(-1px)';
                e.target.style.boxShadow = '0 4px 8px rgba(52, 152, 219, 0.3)';
              }
            }}
            onMouseLeave={(e) => {
              if (!amountError && form.amount && form.description) {
                e.target.style.backgroundColor = '#3498db';
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = 'none';
              }
            }}
          >
            <span>+</span> Add Expense
          </button>
        </form>
      </div>
    );
  }

  // Tablet Layout
  if (isTablet) {
    return (
      <div style={{ 
        background: 'white', 
        padding: '20px', 
        borderRadius: '8px',
        marginTop: '20px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
        border: '1px solid #e2e8f0'
      }}>
        <h4 style={{ 
          marginBottom: '16px', 
          color: '#2c3e50',
          fontSize: '16px',
          fontWeight: 600
        }}>
          Add New Expense
        </h4>
        
        <form onSubmit={submit} style={{ 
          display: 'grid',
          gridTemplateColumns: '2fr 1fr 1fr',
          gap: '12px'
        }}>
          <input
            placeholder="Description"
            value={form.description}
            onChange={e => setForm({ ...form, description: e.target.value })}
            onFocus={(e) => handleInputFocus(e)}
            onBlur={handleInputBlur}
            style={{
              padding: '12px',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              fontSize: '14px',
              outline: 'none',
              transition: 'all 0.3s',
              backgroundColor: '#f8fafc'
            }}
            required
          />
          <div style={{ position: 'relative' }}>
            <input
              type="number"
              min="0.01"
              step="0.01"
              placeholder="Amount (AED)"
              value={form.amount}
              onChange={handleAmountChange}
              onBlur={handleAmountBlur}
              onFocus={handleAmountFocus}
              style={{
                width: '100%',
                padding: '12px',
                border: `1px solid ${amountError ? '#e74c3c' : '#e2e8f0'}`,
                borderRadius: '8px',
                fontSize: '14px',
                outline: 'none',
                transition: 'all 0.3s',
                backgroundColor: '#f8fafc'
              }}
              required
            />
            {amountError && (
              <p style={{ 
                color: '#e74c3c', 
                fontSize: '11px', 
                marginTop: '4px',
                marginBottom: 0,
                position: 'absolute',
                bottom: '-20px',
                left: 0
              }}>
                {amountError}
              </p>
            )}
          </div>
          <select
            value={form.category}
            onChange={e => setForm({ ...form, category: e.target.value })}
            onFocus={(e) => handleInputFocus(e)}
            onBlur={handleInputBlur}
            style={{
              padding: '12px',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              fontSize: '14px',
              outline: 'none',
              backgroundColor: '#f8fafc',
              cursor: 'pointer'
            }}
          >
            <option value="material">Material</option>
            <option value="labor">Labor</option>
            <option value="other">Other</option>
          </select>
          
          {/* Submit Button - Full width below */}
          <div style={{ gridColumn: 'span 3', marginTop: '16px' }}>
            <button 
              type="submit"
              disabled={!!amountError || !form.amount || !form.description}
              style={{
                width: '100%',
                backgroundColor: (!amountError && form.amount && form.description) ? '#3498db' : '#bdc3c7',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                padding: '12px',
                fontSize: '15px',
                fontWeight: 600,
                cursor: (!amountError && form.amount && form.description) ? 'pointer' : 'not-allowed',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                transition: 'all 0.3s',
                opacity: (!amountError && form.amount && form.description) ? 1 : 0.7
              }}
              onMouseEnter={(e) => {
                if (!amountError && form.amount && form.description) {
                  e.target.style.backgroundColor = '#2980b9';
                  e.target.style.transform = 'translateY(-1px)';
                  e.target.style.boxShadow = '0 4px 8px rgba(52, 152, 219, 0.3)';
                }
              }}
              onMouseLeave={(e) => {
                if (!amountError && form.amount && form.description) {
                  e.target.style.backgroundColor = '#3498db';
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = 'none';
                }
              }}
            >
              <span>+</span> Add Expense
            </button>
          </div>
        </form>
      </div>
    );
  }

  // Desktop Layout
  return (
    <div style={{ 
      background: 'white', 
      padding: '24px', 
      borderRadius: '8px',
      marginTop: '24px',
      boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
      border: '1px solid #e2e8f0'
    }}>
      <h4 style={{ 
        marginBottom: '20px', 
        color: '#2c3e50',
        fontSize: '16px',
        fontWeight: 600
      }}>
        Add New Expense
      </h4>
      
      <form onSubmit={submit} style={{ 
        display: 'grid', 
        gridTemplateColumns: '2fr 1fr 1fr auto', 
        gap: '12px',
        alignItems: 'start'
      }}>
        <input
          placeholder="Description"
          value={form.description}
          onChange={e => setForm({ ...form, description: e.target.value })}
          onFocus={(e) => handleInputFocus(e)}
          onBlur={handleInputBlur}
          style={{
            padding: '12px',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            fontSize: '14px',
            outline: 'none',
            transition: 'all 0.3s',
            backgroundColor: '#f8fafc'
          }}
          required
        />
        <div>
          <input
            type="number"
            min="0.01"
            step="0.01"
            placeholder="Amount (AED)"
            value={form.amount}
            onChange={handleAmountChange}
            onBlur={handleAmountBlur}
            onFocus={handleAmountFocus}
            style={{
              width: '100%',
              padding: '12px',
              border: `1px solid ${amountError ? '#e74c3c' : '#e2e8f0'}`,
              borderRadius: '8px',
              fontSize: '14px',
              outline: 'none',
              transition: 'all 0.3s',
              backgroundColor: '#f8fafc'
            }}
            required
          />
          {amountError && (
            <p style={{ 
              color: '#e74c3c', 
              fontSize: '11px', 
              marginTop: '4px',
              marginBottom: 0
            }}>
              ⚠️ {amountError}
            </p>
          )}
        </div>
        <select
          value={form.category}
          onChange={e => setForm({ ...form, category: e.target.value })}
          onFocus={(e) => handleInputFocus(e)}
          onBlur={handleInputBlur}
          style={{
            padding: '12px',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            fontSize: '14px',
            outline: 'none',
            backgroundColor: '#f8fafc',
            cursor: 'pointer'
          }}
        >
          <option value="material">Material</option>
          <option value="labor">Labor</option>
          <option value="other">Other</option>
        </select>
        <button 
          type="submit"
          disabled={!!amountError || !form.amount || !form.description}
          style={{
            backgroundColor: (!amountError && form.amount && form.description) ? '#3498db' : '#bdc3c7',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            padding: '12px 24px',
            fontSize: '14px',
            fontWeight: 600,
            cursor: (!amountError && form.amount && form.description) ? 'pointer' : 'not-allowed',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            transition: 'all 0.3s',
            whiteSpace: 'nowrap',
            opacity: (!amountError && form.amount && form.description) ? 1 : 0.7,
            height: '45px'
          }}
          onMouseEnter={(e) => {
            if (!amountError && form.amount && form.description) {
              e.target.style.backgroundColor = '#2980b9';
              e.target.style.transform = 'translateY(-1px)';
              e.target.style.boxShadow = '0 4px 8px rgba(52, 152, 219, 0.3)';
            }
          }}
          onMouseLeave={(e) => {
            if (!amountError && form.amount && form.description) {
              e.target.style.backgroundColor = '#3498db';
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = 'none';
            }
          }}
        >
          <span>+</span> Add Expense
        </button>
      </form>
    </div>
  );
}