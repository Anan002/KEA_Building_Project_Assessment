'use client';
import React, { useState, useEffect } from 'react';
import API from '../services/api';

export default function AddProjectModal({ open, onClose, refresh }) {
  const [formData, setFormData] = useState({
    name: '',
    client_name: '',
    estimated_budget: '',
    mobile_number: '',
    expected_closing_date: ''
  });

  const [errors, setErrors] = useState({
    client_name: '',
    estimated_budget: '',
    mobile_number: '',
    expected_closing_date: ''
  });

  const [isMobile, setIsMobile] = useState(false);

  // Check screen size for responsive layout
  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 640);
    };
    
    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  const validateClientName = (name) => {
    const nameRegex = /^[A-Za-z\s.]+$/;
    if (!nameRegex.test(name)) {
      return 'Client name should only contain letters, spaces, and dots';
    }
    if (name.trim().length < 2) {
      return 'Client name must be at least 2 characters long';
    }
    return '';
  };

  const validateBudget = (budget) => {
    const numBudget = Number(budget);
    if (numBudget < 1) {
      return 'Estimated budget must be at least 1 AED';
    }
    if (!Number.isInteger(numBudget)) {
      return 'Estimated budget must be a whole number';
    }
    return '';
  };

  const validateMobileNumber = (number) => {
    const cleanNumber = number.replace(/\D/g, '');
    if (cleanNumber.length !== 9) {
      return 'Mobile number must be exactly 9 digits';
    }
    if (!cleanNumber.startsWith('5')) {
      return 'Mobile number should start with 5';
    }
    return '';
  };

  const validateClosingDate = (date) => {
    if (!date) return '';
    
    const selectedDate = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (selectedDate < today) {
      return 'Closing date cannot be in the past';
    }
    return '';
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    setErrors({
      ...errors,
      [name]: ''
    });

    if (name === 'mobile_number') {
      const digits = value.replace(/\D/g, '');
      const limitedDigits = digits.slice(0, 9);
      setFormData({
        ...formData,
        mobile_number: limitedDigits
      });
    } else {
      setFormData({
        ...formData,
        [name]: value
      });
    }

    // Real-time validation for closing date
    if (name === 'expected_closing_date') {
      const dateError = validateClosingDate(value);
      if (dateError) {
        setErrors(prev => ({
          ...prev,
          expected_closing_date: dateError
        }));
      }
    }
  };

  const validateForm = () => {
    const clientNameError = validateClientName(formData.client_name);
    const budgetError = validateBudget(formData.estimated_budget);
    const mobileError = validateMobileNumber(formData.mobile_number);
    const closingDateError = validateClosingDate(formData.expected_closing_date);

    setErrors({
      client_name: clientNameError,
      estimated_budget: budgetError,
      mobile_number: mobileError,
      expected_closing_date: closingDateError
    });

    return !clientNameError && !budgetError && !mobileError && !closingDateError;
  };

  const submit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      const projectData = {
        ...formData,
        mobile_number: `+971${formData.mobile_number}`,
        estimated_budget: Number(formData.estimated_budget)
      };

      console.log('📤 Sending project data to API:', projectData);

      const response = await API.post('/projects', projectData);
      
      console.log('✅ Project created successfully:', response.data);

      refresh();
      onClose();
      setFormData({ 
        name: '', 
        client_name: '', 
        estimated_budget: '',
        mobile_number: '',
        expected_closing_date: ''
      });
      setErrors({ 
        client_name: '', 
        estimated_budget: '', 
        mobile_number: '',
        expected_closing_date: ''
      });
    } catch (err) {
      console.error('❌ Error adding project:', err);
      alert('Failed to add project. Please try again.');
    }
  };

  // Get today's date in YYYY-MM-DD format for min attribute
  const today = new Date().toISOString().split('T')[0];

  if (!open) return null;

  // Mobile Modal
  if (isMobile) {
    return (
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'flex-end',
        zIndex: 1000,
        animation: 'fadeIn 0.3s ease'
      }}>
        <div style={{
          background: 'white',
          width: '100%',
          maxHeight: '90vh',
          overflowY: 'auto',
          borderRadius: '20px 20px 0 0',
          padding: '24px 20px',
          boxShadow: '0 -4px 20px rgba(0, 0, 0, 0.15)',
          animation: 'slideUp 0.3s ease'
        }}>
          {/* Drag indicator for mobile */}
          <div style={{
            width: '40px',
            height: '4px',
            backgroundColor: '#e2e8f0',
            borderRadius: '2px',
            margin: '0 auto 20px'
          }} />

          <h2 style={{ 
            fontSize: '22px', 
            color: '#2c3e50', 
            marginBottom: '24px',
            fontWeight: 600,
            textAlign: 'center'
          }}>
            Add New Project
          </h2>

          <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Project Name */}
            <div>
              <label style={{
                display: 'block',
                fontSize: '14px',
                color: '#4a5568',
                marginBottom: '6px',
                fontWeight: 500
              }}>
                Project Name <span style={{ color: '#e74c3c' }}>*</span>
              </label>
              <input
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g., Villa Renovation"
                required
                style={{
                  width: '100%',
                  padding: '14px',
                  border: '1px solid #e2e8f0',
                  borderRadius: '10px',
                  fontSize: '16px',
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
              />
            </div>

            {/* Client Name */}
            <div>
              <label style={{
                display: 'block',
                fontSize: '14px',
                color: '#4a5568',
                marginBottom: '6px',
                fontWeight: 500
              }}>
                Client Name <span style={{ color: '#e74c3c' }}>*</span>
              </label>
              <input
                name="client_name"
                value={formData.client_name}
                onChange={handleChange}
                placeholder="e.g., Ahmed Al Mansoori"
                required
                style={{
                  width: '100%',
                  padding: '14px',
                  border: `1px solid ${errors.client_name ? '#e74c3c' : '#e2e8f0'}`,
                  borderRadius: '10px',
                  fontSize: '16px',
                  outline: 'none',
                  transition: 'all 0.3s',
                  backgroundColor: '#f8fafc'
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = errors.client_name ? '#e74c3c' : '#3498db';
                  e.target.style.backgroundColor = 'white';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = errors.client_name ? '#e74c3c' : '#e2e8f0';
                  e.target.style.backgroundColor = '#f8fafc';
                }}
              />
              {errors.client_name && (
                <p style={{ color: '#e74c3c', fontSize: '13px', marginTop: '6px' }}>
                  {errors.client_name}
                </p>
              )}
            </div>

            {/* Mobile Number */}
            <div>
              <label style={{
                display: 'block',
                fontSize: '14px',
                color: '#4a5568',
                marginBottom: '6px',
                fontWeight: 500
              }}>
                Mobile Number <span style={{ color: '#e74c3c' }}>*</span>
              </label>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <span style={{ 
                  background: '#f0f0f0', 
                  padding: '14px', 
                  border: '1px solid #e2e8f0',
                  borderRight: 'none',
                  borderRadius: '10px 0 0 10px',
                  color: '#4a5568',
                  fontSize: '16px',
                  fontWeight: 500
                }}>
                  +971
                </span>
                <input
                  name="mobile_number"
                  type="tel"
                  value={formData.mobile_number}
                  onChange={handleChange}
                  placeholder="50 123 4567"
                  required
                  style={{ 
                    flex: 1,
                    padding: '14px',
                    border: `1px solid ${errors.mobile_number ? '#e74c3c' : '#e2e8f0'}`,
                    borderLeft: 'none',
                    borderRadius: '0 10px 10px 0',
                    fontSize: '16px',
                    outline: 'none',
                    backgroundColor: '#f8fafc'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = errors.mobile_number ? '#e74c3c' : '#3498db';
                    e.target.style.backgroundColor = 'white';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = errors.mobile_number ? '#e74c3c' : '#e2e8f0';
                    e.target.style.backgroundColor = '#f8fafc';
                  }}
                />
              </div>
              {errors.mobile_number && (
                <p style={{ color: '#e74c3c', fontSize: '13px', marginTop: '6px' }}>
                  {errors.mobile_number}
                </p>
              )}
              <p style={{ color: '#7f8c8d', fontSize: '12px', marginTop: '6px' }}>
                Enter 9 digits (e.g., 501234567)
              </p>
            </div>

            {/* Estimated Budget */}
            <div>
              <label style={{
                display: 'block',
                fontSize: '14px',
                color: '#4a5568',
                marginBottom: '6px',
                fontWeight: 500
              }}>
                Estimated Budget (AED) <span style={{ color: '#e74c3c' }}>*</span>
              </label>
              <input
                name="estimated_budget"
                type="number"
                min="1"
                step="1"
                value={formData.estimated_budget}
                onChange={handleChange}
                placeholder="e.g., 450000"
                required
                style={{
                  width: '100%',
                  padding: '14px',
                  border: `1px solid ${errors.estimated_budget ? '#e74c3c' : '#e2e8f0'}`,
                  borderRadius: '10px',
                  fontSize: '16px',
                  outline: 'none',
                  transition: 'all 0.3s',
                  backgroundColor: '#f8fafc'
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = errors.estimated_budget ? '#e74c3c' : '#3498db';
                  e.target.style.backgroundColor = 'white';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = errors.estimated_budget ? '#e74c3c' : '#e2e8f0';
                  e.target.style.backgroundColor = '#f8fafc';
                }}
              />
              {errors.estimated_budget && (
                <p style={{ color: '#e74c3c', fontSize: '13px', marginTop: '6px' }}>
                  {errors.estimated_budget}
                </p>
              )}
            </div>

            {/* Expected Closing Date - New Field */}
            <div>
              <label style={{
                display: 'block',
                fontSize: '14px',
                color: '#4a5568',
                marginBottom: '6px',
                fontWeight: 500
              }}>
                Expected Closing Date
              </label>
              <input
                name="expected_closing_date"
                type="date"
                min={today}
                value={formData.expected_closing_date}
                onChange={handleChange}
                style={{
                  width: '100%',
                  padding: '14px',
                  border: `1px solid ${errors.expected_closing_date ? '#e74c3c' : '#e2e8f0'}`,
                  borderRadius: '10px',
                  fontSize: '16px',
                  outline: 'none',
                  transition: 'all 0.3s',
                  backgroundColor: '#f8fafc',
                  color: '#2c3e50'
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = errors.expected_closing_date ? '#e74c3c' : '#3498db';
                  e.target.style.backgroundColor = 'white';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = errors.expected_closing_date ? '#e74c3c' : '#e2e8f0';
                  e.target.style.backgroundColor = '#f8fafc';
                }}
              />
              {errors.expected_closing_date && (
                <p style={{ color: '#e74c3c', fontSize: '13px', marginTop: '6px' }}>
                  {errors.expected_closing_date}
                </p>
              )}
              <p style={{ color: '#7f8c8d', fontSize: '12px', marginTop: '6px' }}>
                Select the expected project completion date
              </p>
            </div>

            {/* Action Buttons */}
            <div style={{ 
              display: 'flex', 
              gap: '12px',
              marginTop: '12px'
            }}>
              <button 
                type="submit"
                style={{
                  flex: 1,
                  backgroundColor: '#3498db',
                  color: 'white',
                  border: 'none',
                  borderRadius: '10px',
                  padding: '16px',
                  fontSize: '16px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.3s'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#2980b9'}
                onMouseLeave={(e) => e.target.style.backgroundColor = '#3498db'}
              >
                Create Project
              </button>
              <button 
                type="button"
                onClick={onClose}
                style={{
                  flex: 1,
                  backgroundColor: '#95a5a6',
                  color: 'white',
                  border: 'none',
                  borderRadius: '10px',
                  padding: '16px',
                  fontSize: '16px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.3s'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#7f8c8d'}
                onMouseLeave={(e) => e.target.style.backgroundColor = '#95a5a6'}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>

        <style jsx>{`
          @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
          }
          @keyframes slideUp {
            from { transform: translateY(100%); }
            to { transform: translateY(0); }
          }
        `}</style>
      </div>
    );
  }

  // Desktop/Tablet Modal
  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 1000,
      padding: '20px'
    }}>
      <div style={{
        background: 'white',
        borderRadius: '12px',
        width: '100%',
        maxWidth: '500px',
        maxHeight: '90vh',
        overflowY: 'auto',
        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
        animation: 'fadeInScale 0.3s ease'
      }}>
        <div style={{ padding: '30px' }}>
          <h2 style={{ 
            fontSize: '24px', 
            color: '#2c3e50', 
            marginBottom: '24px',
            fontWeight: 600
          }}>
            Add New Project
          </h2>

          <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Project Name */}
            <div>
              <label style={{
                display: 'block',
                fontSize: '14px',
                color: '#4a5568',
                marginBottom: '6px',
                fontWeight: 500
              }}>
                Project Name <span style={{ color: '#e74c3c' }}>*</span>
              </label>
              <input
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g., Villa Renovation"
                required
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
              />
            </div>

            {/* Client Name */}
            <div>
              <label style={{
                display: 'block',
                fontSize: '14px',
                color: '#4a5568',
                marginBottom: '6px',
                fontWeight: 500
              }}>
                Client Name <span style={{ color: '#e74c3c' }}>*</span>
              </label>
              <input
                name="client_name"
                value={formData.client_name}
                onChange={handleChange}
                placeholder="e.g., Ahmed Al Mansoori"
                required
                style={{
                  width: '100%',
                  padding: '12px',
                  border: `1px solid ${errors.client_name ? '#e74c3c' : '#e2e8f0'}`,
                  borderRadius: '8px',
                  fontSize: '14px',
                  outline: 'none',
                  transition: 'all 0.3s',
                  backgroundColor: '#f8fafc'
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = errors.client_name ? '#e74c3c' : '#3498db';
                  e.target.style.backgroundColor = 'white';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = errors.client_name ? '#e74c3c' : '#e2e8f0';
                  e.target.style.backgroundColor = '#f8fafc';
                }}
              />
              {errors.client_name && (
                <p style={{ color: '#e74c3c', fontSize: '12px', marginTop: '5px' }}>
                  {errors.client_name}
                </p>
              )}
            </div>

            {/* Mobile Number */}
            <div>
              <label style={{
                display: 'block',
                fontSize: '14px',
                color: '#4a5568',
                marginBottom: '6px',
                fontWeight: 500
              }}>
                Mobile Number <span style={{ color: '#e74c3c' }}>*</span>
              </label>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <span style={{ 
                  background: '#f0f0f0', 
                  padding: '12px', 
                  border: '1px solid #e2e8f0',
                  borderRight: 'none',
                  borderRadius: '8px 0 0 8px',
                  color: '#4a5568',
                  fontSize: '14px',
                  fontWeight: 500
                }}>
                  +971
                </span>
                <input
                  name="mobile_number"
                  type="tel"
                  value={formData.mobile_number}
                  onChange={handleChange}
                  placeholder="50 123 4567"
                  required
                  style={{ 
                    flex: 1,
                    padding: '12px',
                    border: `1px solid ${errors.mobile_number ? '#e74c3c' : '#e2e8f0'}`,
                    borderLeft: 'none',
                    borderRadius: '0 8px 8px 0',
                    fontSize: '14px',
                    outline: 'none',
                    backgroundColor: '#f8fafc'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = errors.mobile_number ? '#e74c3c' : '#3498db';
                    e.target.style.backgroundColor = 'white';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = errors.mobile_number ? '#e74c3c' : '#e2e8f0';
                    e.target.style.backgroundColor = '#f8fafc';
                  }}
                />
              </div>
              {errors.mobile_number && (
                <p style={{ color: '#e74c3c', fontSize: '12px', marginTop: '5px' }}>
                  {errors.mobile_number}
                </p>
              )}
              <p style={{ color: '#7f8c8d', fontSize: '11px', marginTop: '5px' }}>
                Enter 9 digits (e.g., 501234567)
              </p>
            </div>

            {/* Estimated Budget */}
            <div>
              <label style={{
                display: 'block',
                fontSize: '14px',
                color: '#4a5568',
                marginBottom: '6px',
                fontWeight: 500
              }}>
                Estimated Budget (AED) <span style={{ color: '#e74c3c' }}>*</span>
              </label>
              <input
                name="estimated_budget"
                type="number"
                min="1"
                step="1"
                value={formData.estimated_budget}
                onChange={handleChange}
                placeholder="e.g., 450000"
                required
                style={{
                  width: '100%',
                  padding: '12px',
                  border: `1px solid ${errors.estimated_budget ? '#e74c3c' : '#e2e8f0'}`,
                  borderRadius: '8px',
                  fontSize: '14px',
                  outline: 'none',
                  transition: 'all 0.3s',
                  backgroundColor: '#f8fafc'
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = errors.estimated_budget ? '#e74c3c' : '#3498db';
                  e.target.style.backgroundColor = 'white';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = errors.estimated_budget ? '#e74c3c' : '#e2e8f0';
                  e.target.style.backgroundColor = '#f8fafc';
                }}
              />
              {errors.estimated_budget && (
                <p style={{ color: '#e74c3c', fontSize: '12px', marginTop: '5px' }}>
                  {errors.estimated_budget}
                </p>
              )}
            </div>

            {/* Expected Closing Date - New Field */}
            <div>
              <label style={{
                display: 'block',
                fontSize: '14px',
                color: '#4a5568',
                marginBottom: '6px',
                fontWeight: 500
              }}>
                Expected Closing Date
              </label>
              <input
                name="expected_closing_date"
                type="date"
                min={today}
                value={formData.expected_closing_date}
                onChange={handleChange}
                style={{
                  width: '100%',
                  padding: '12px',
                  border: `1px solid ${errors.expected_closing_date ? '#e74c3c' : '#e2e8f0'}`,
                  borderRadius: '8px',
                  fontSize: '14px',
                  outline: 'none',
                  transition: 'all 0.3s',
                  backgroundColor: '#f8fafc',
                  color: '#2c3e50'
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = errors.expected_closing_date ? '#e74c3c' : '#3498db';
                  e.target.style.backgroundColor = 'white';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = errors.expected_closing_date ? '#e74c3c' : '#e2e8f0';
                  e.target.style.backgroundColor = '#f8fafc';
                }}
              />
              {errors.expected_closing_date && (
                <p style={{ color: '#e74c3c', fontSize: '12px', marginTop: '5px' }}>
                  {errors.expected_closing_date}
                </p>
              )}
              <p style={{ color: '#7f8c8d', fontSize: '11px', marginTop: '5px' }}>
                Select the expected project completion date
              </p>
            </div>

            {/* Action Buttons */}
            <div style={{ 
              display: 'flex', 
              gap: '12px',
              marginTop: '10px'
            }}>
              <button 
                type="submit"
                style={{
                  flex: 1,
                  backgroundColor: '#3498db',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '12px 20px',
                  fontSize: '14px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.3s'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#2980b9'}
                onMouseLeave={(e) => e.target.style.backgroundColor = '#3498db'}
              >
                Create Project
              </button>
              <button 
                type="button"
                onClick={onClose}
                style={{
                  flex: 1,
                  backgroundColor: '#95a5a6',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '12px 20px',
                  fontSize: '14px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.3s'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#7f8c8d'}
                onMouseLeave={(e) => e.target.style.backgroundColor = '#95a5a6'}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>

        <style jsx>{`
          @keyframes fadeInScale {
            from {
              opacity: 0;
              transform: scale(0.95);
            }
            to {
              opacity: 1;
              transform: scale(1);
            }
          }
        `}</style>
      </div>
    </div>
  );
}