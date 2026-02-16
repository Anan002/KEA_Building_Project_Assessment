'use client';
import { useState, useEffect } from 'react';
import API from '../services/api';

export default function ExpenseForm({ projectId, refresh }) {
  const [form, setForm] = useState({
    description: '',
    amount: '',
    category: 'material'
  });
  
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

  const submit = async (e) => {
    e.preventDefault();
    if (!form.description || !form.amount) return;
    
    try {
      await API.post('/expenses', { 
        ...form, 
        project_id: projectId,
        amount: parseFloat(form.amount)
      });
      
      setForm({ description: '', amount: '', category: 'material' });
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
              onFocus={(e) => {
                e.target.style.borderColor = '#3498db';
                e.target.style.backgroundColor = 'white';
                e.target.style.boxShadow = '0 0 0 3px rgba(52, 152, 219, 0.1)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = '#e2e8f0';
                e.target.style.backgroundColor = '#f8fafc';
                e.target.style.boxShadow = 'none';
              }}
              required
            />
          </div>

          {/* Amount Field */}
          <div>
            <label style={{
              display: 'block',
              fontSize: '13px',
              color: '#7f8c8d',
              marginBottom: '4px',
              fontWeight: 500
            }}>
              Amount (AED)
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              placeholder="0.00"
              value={form.amount}
              onChange={e => setForm({ ...form, amount: e.target.value })}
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
              onFocus={(e) => {
                e.target.style.borderColor = '#3498db';
                e.target.style.backgroundColor = 'white';
                e.target.style.boxShadow = '0 0 0 3px rgba(52, 152, 219, 0.1)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = '#e2e8f0';
                e.target.style.backgroundColor = '#f8fafc';
                e.target.style.boxShadow = 'none';
              }}
              required
            />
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
            style={{
              width: '100%',
              backgroundColor: '#3498db',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              padding: '14px',
              fontSize: '15px',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              transition: 'all 0.3s',
              marginTop: '8px'
            }}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = '#2980b9';
              e.target.style.transform = 'translateY(-1px)';
              e.target.style.boxShadow = '0 4px 8px rgba(52, 152, 219, 0.3)';
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = '#3498db';
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = 'none';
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
            style={{
              padding: '12px',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              fontSize: '14px',
              outline: 'none',
              transition: 'all 0.3s',
              backgroundColor: '#f8fafc'
            }}
            onFocus={(e) => {
              e.target.style.borderColor = '#3498db';
              e.target.style.backgroundColor = 'white';
              e.target.style.boxShadow = '0 0 0 3px rgba(52, 152, 219, 0.1)';
            }}
            onBlur={(e) => {
              e.target.style.borderColor = '#e2e8f0';
              e.target.style.backgroundColor = '#f8fafc';
              e.target.style.boxShadow = 'none';
            }}
            required
          />
          <input
            type="number"
            min="0"
            step="0.01"
            placeholder="Amount (AED)"
            value={form.amount}
            onChange={e => setForm({ ...form, amount: e.target.value })}
            style={{
              padding: '12px',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              fontSize: '14px',
              outline: 'none',
              transition: 'all 0.3s',
              backgroundColor: '#f8fafc'
            }}
            onFocus={(e) => {
              e.target.style.borderColor = '#3498db';
              e.target.style.backgroundColor = 'white';
              e.target.style.boxShadow = '0 0 0 3px rgba(52, 152, 219, 0.1)';
            }}
            onBlur={(e) => {
              e.target.style.borderColor = '#e2e8f0';
              e.target.style.backgroundColor = '#f8fafc';
              e.target.style.boxShadow = 'none';
            }}
            required
          />
          <select
            value={form.category}
            onChange={e => setForm({ ...form, category: e.target.value })}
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
          <div style={{ gridColumn: 'span 3', marginTop: '8px' }}>
            <button 
              type="submit"
              style={{
                width: '100%',
                backgroundColor: '#3498db',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                padding: '12px',
                fontSize: '15px',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                transition: 'all 0.3s'
              }}
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = '#2980b9';
                e.target.style.transform = 'translateY(-1px)';
                e.target.style.boxShadow = '0 4px 8px rgba(52, 152, 219, 0.3)';
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = '#3498db';
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = 'none';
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
        alignItems: 'center'
      }}>
        <input
          placeholder="Description"
          value={form.description}
          onChange={e => setForm({ ...form, description: e.target.value })}
          style={{
            padding: '12px',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            fontSize: '14px',
            outline: 'none',
            transition: 'all 0.3s',
            backgroundColor: '#f8fafc'
          }}
          onFocus={(e) => {
            e.target.style.borderColor = '#3498db';
            e.target.style.backgroundColor = 'white';
            e.target.style.boxShadow = '0 0 0 3px rgba(52, 152, 219, 0.1)';
          }}
          onBlur={(e) => {
            e.target.style.borderColor = '#e2e8f0';
            e.target.style.backgroundColor = '#f8fafc';
            e.target.style.boxShadow = 'none';
          }}
          required
        />
        <input
          type="number"
          min="0"
          step="0.01"
          placeholder="Amount (AED)"
          value={form.amount}
          onChange={e => setForm({ ...form, amount: e.target.value })}
          style={{
            padding: '12px',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            fontSize: '14px',
            outline: 'none',
            transition: 'all 0.3s',
            backgroundColor: '#f8fafc'
          }}
          onFocus={(e) => {
            e.target.style.borderColor = '#3498db';
            e.target.style.backgroundColor = 'white';
            e.target.style.boxShadow = '0 0 0 3px rgba(52, 152, 219, 0.1)';
          }}
          onBlur={(e) => {
            e.target.style.borderColor = '#e2e8f0';
            e.target.style.backgroundColor = '#f8fafc';
            e.target.style.boxShadow = 'none';
          }}
          required
        />
        <select
          value={form.category}
          onChange={e => setForm({ ...form, category: e.target.value })}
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
          style={{
            backgroundColor: '#3498db',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            padding: '12px 24px',
            fontSize: '14px',
            fontWeight: 600,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            transition: 'all 0.3s',
            whiteSpace: 'nowrap'
          }}
          onMouseEnter={(e) => {
            e.target.style.backgroundColor = '#2980b9';
            e.target.style.transform = 'translateY(-1px)';
            e.target.style.boxShadow = '0 4px 8px rgba(52, 152, 219, 0.3)';
          }}
          onMouseLeave={(e) => {
            e.target.style.backgroundColor = '#3498db';
            e.target.style.transform = 'translateY(0)';
            e.target.style.boxShadow = 'none';
          }}
        >
          <span>+</span> Add Expense
        </button>
      </form>
    </div>
  );
}