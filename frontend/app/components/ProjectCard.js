'use client';
import { useState, useEffect } from 'react';
import API from '../services/api';
import ExpenseForm from './ExpenseForm';

export default function ProjectCard({ project, refresh }) {
  const [open, setOpen] = useState(false);
  const [details, setDetails] = useState(null);
  const [editingExpense, setEditingExpense] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  
  // Local state for project data to update header immediately
  const [projectData, setProjectData] = useState(project);

  // Check screen size for responsive layout
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Update local state when project prop changes
  useEffect(() => {
    setProjectData(project);
  }, [project]);

  const fetchDetails = async (forceRefresh = false) => {
    if (loading && !forceRefresh) return;
    
    setLoading(true);
    try {
      // Add timestamp to bust cache
      const timestamp = new Date().getTime();
      const res = await API.get(`/projects/${project.id}?t=${timestamp}`);
      
      console.log('Fetched expenses count:', res.data.expenses?.length);
      console.log('Expenses:', res.data.expenses);
      
      setDetails(res.data);
      
      // Update the local project data with the new totals
      setProjectData(prev => ({
        ...prev,
        total_expenses: res.data.total_expenses,
        remaining_budget: res.data.remaining_budget
      }));
    } catch (err) {
      console.error('Error fetching project details:', err);
    } finally {
      setLoading(false);
    }
  };

  const toggle = (e) => {
    e.stopPropagation();
    setOpen(!open);
    if (!open && !details) {
      fetchDetails();
    }
  };

  const handleDeleteProject = async (e) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this project? All expenses will also be deleted.')) {
      try {
        await API.delete(`/projects/${project.id}`);
        refresh();
      } catch (err) {
        console.error('Error deleting project:', err);
        alert('Failed to delete project');
      }
    }
  };

  const handleDeleteExpense = async (e, expenseId) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this expense?')) {
      try {
        await API.delete(`/expenses/${expenseId}`);
        await fetchDetails(true);
      } catch (err) {
        console.error('Error deleting expense:', err);
        alert('Failed to delete expense');
      }
    }
  };

  const handleUpdateExpense = async (expense) => {
    try {
      await API.put(`/expenses/${expense.id}`, expense);
      setEditingExpense(null);
      await fetchDetails(true);
    } catch (err) {
      console.error('Error updating expense:', err);
      alert('Failed to update expense');
    }
  };

  const handleAddExpenseRefresh = async () => {
    await fetchDetails(true);
  };

  // Format mobile number for display
  const formatMobileNumber = (mobile_number) => {
    if (!mobile_number) return 'N/A';
    if (mobile_number.startsWith('+971')) {
      const number = mobile_number.slice(4);
      if (number.length === 9) {
        return `+971 ${number.slice(0,2)} ${number.slice(2,5)} ${number.slice(5)}`;
      }
    }
    return mobile_number;
  };

  // Format date for display (without time)
  const formatDateOnly = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  // Format date with time for expenses
  const formatDateTime = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Calculate remaining days until closing date
  const getRemainingDays = (closingDate) => {
    if (!closingDate) return null;
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const closeDate = new Date(closingDate);
    closeDate.setHours(0, 0, 0, 0);
    
    const diffTime = closeDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays;
  };

  // Get status color based on remaining days
  const getDaysStatusColor = (days) => {
    if (days === null) return '#7f8c8d';
    if (days < 0) return '#e74c3c'; // Overdue - Red
    if (days === 0) return '#f39c12'; // Today - Orange
    if (days <= 7) return '#f39c12'; // Urgent (<= 7 days) - Orange
    if (days <= 30) return '#f1c40f'; // Warning (<= 30 days) - Yellow
    return '#27ae60'; // Good (> 30 days) - Green
  };

  // Get status text based on remaining days
  const getDaysStatusText = (days) => {
    if (days === null) return 'No closing date set';
    if (days < 0) return `Overdue by ${Math.abs(days)} days`;
    if (days === 0) return 'Closing today';
    if (days === 1) return '1 day remaining';
    return `${days} days remaining`;
  };

  const remainingDays = projectData.expected_closing_date 
    ? getRemainingDays(projectData.expected_closing_date) 
    : null;

  // Debug: Log when details change
  useEffect(() => {
    if (details) {
      console.log('Details updated, expenses length:', details.expenses?.length);
    }
  }, [details]);

  // Mobile Header View (Card Layout) - UNCHANGED
  const MobileHeader = () => (
    <div style={{ 
      padding: '16px',
      display: 'flex',
      flexDirection: 'column',
      gap: '12px',
      borderBottom: open ? '1px solid #e2e8f0' : 'none',
      cursor: 'pointer',
      userSelect: 'none'
    }}
    onClick={toggle}
    >
      {/* Top Row: Project Name and Expand Icon */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        gap: '10px'
      }}>
        <div style={{ flex: 1 }}>
          <h3 style={{ 
            color: '#2c3e50', 
            marginBottom: 4,
            fontSize: '18px',
            fontWeight: 600
          }}>
            {projectData.name}
          </h3>
          <p style={{ 
            color: '#7f8c8d', 
            fontSize: '14px',
            marginBottom: 4
          }}>
            {projectData.client_name}
          </p>
          <p style={{ 
            color: '#95a5a6', 
            fontSize: '13px'
          }}>
            {formatMobileNumber(projectData.mobile_number)}
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ color: '#3498db', fontSize: '20px' }}>
            {open ? '▼' : '▶'}
          </span>
        </div>
      </div>

      {/* Middle Row: Budget Info */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '10px',
        backgroundColor: '#f8fafc',
        padding: '12px',
        borderRadius: '8px'
      }}>
        <div>
          <p style={{ fontSize: '11px', color: '#7f8c8d', marginBottom: 2 }}>Estimated</p>
          <p style={{ fontWeight: 600, color: '#2c3e50', fontSize: '14px' }}>
            AED {Number(projectData.estimated_budget).toLocaleString()}
          </p>
        </div>
        <div>
          <p style={{ fontSize: '11px', color: '#7f8c8d', marginBottom: 2 }}>Total Expenses</p>
          <p style={{ fontWeight: 600, color: '#e74c3c', fontSize: '14px' }}>
            AED {Number(projectData.total_expenses || 0).toLocaleString()}
          </p>
        </div>
        <div style={{ gridColumn: 'span 2' }}>
          <p style={{ fontSize: '11px', color: '#7f8c8d', marginBottom: 2 }}>Remaining Budget</p>
          <p style={{ 
            fontWeight: 600, 
            color: Number(projectData.remaining_budget) < 0 ? '#e74c3c' : '#27ae60',
            fontSize: '16px'
          }}>
            AED {Number(projectData.remaining_budget || 0).toLocaleString()}
          </p>
        </div>
      </div>

      {/* Bottom Row: Delete Button */}
      <div onClick={(e) => e.stopPropagation()} style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button 
          onClick={handleDeleteProject}
          style={{
            backgroundColor: '#e74c3c',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            padding: '8px 16px',
            fontSize: '13px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '5px'
          }}
          title="Delete Project"
        >
          🗑️ Delete
        </button>
      </div>
    </div>
  );

  // Desktop Header View (Grid Layout) - UNCHANGED
  const DesktopHeader = () => (
    <div style={{ 
      padding: '20px',
      display: 'grid',
      gridTemplateColumns: '2fr 1.5fr 1.5fr 1fr 1fr 0.5fr 0.3fr',
      gap: '20px',
      alignItems: 'center',
      borderBottom: open ? '1px solid #e2e8f0' : 'none',
      cursor: 'pointer',
      userSelect: 'none'
    }}
    onClick={toggle}
    >
      <div>
        <h3 style={{ color: '#2c3e50', marginBottom: 5, fontSize: '16px' }}>{projectData.name}</h3>
        <p style={{ color: '#7f8c8d', fontSize: '13px' }}>{projectData.client_name}</p>
      </div>

      <div>
        <p style={{ fontSize: '11px', color: '#7f8c8d', marginBottom: 2 }}>Mobile</p>
        <p style={{ fontWeight: 500, color: '#2c3e50', fontSize: '13px' }}>
          {formatMobileNumber(projectData.mobile_number)}
        </p>
      </div>
      
      <div>
        <p style={{ fontSize: '11px', color: '#7f8c8d', marginBottom: 2 }}>Budget</p>
        <p style={{ fontWeight: 600, color: '#2c3e50', fontSize: '14px' }}>
          AED {Number(projectData.estimated_budget).toLocaleString()}
        </p>
      </div>
      
      <div>
        <p style={{ fontSize: '11px', color: '#7f8c8d', marginBottom: 2 }}>Total Expenses</p>
        <p style={{ fontWeight: 600, color: '#e74c3c', fontSize: '14px' }}>
          AED {Number(projectData.total_expenses || 0).toLocaleString()}
        </p>
      </div>
      
      <div>
        <p style={{ fontSize: '11px', color: '#7f8c8d', marginBottom: 2 }}>Remaining Budget</p>
        <p style={{ 
          fontWeight: 600, 
          color: Number(projectData.remaining_budget) < 0 ? '#e74c3c' : '#27ae60',
          fontSize: '14px'
        }}>
          AED {Number(projectData.remaining_budget || 0).toLocaleString()}
        </p>
      </div>

      <div style={{ textAlign: 'right' }}>
        <span style={{ color: '#3498db', fontSize: '18px' }}>{open ? '▼' : '▶'}</span>
      </div>

      <div onClick={(e) => e.stopPropagation()}>
        <button 
          onClick={handleDeleteProject}
          style={{
            backgroundColor: '#e74c3c',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            padding: '6px 12px',
            fontSize: '13px',
            cursor: 'pointer'
          }}
        >
          Delete
        </button>
      </div>
    </div>
  );

  // Mobile Expenses View
  const MobileExpensesView = () => (
    <div style={{ marginBottom: 20 }}>
      <h4 style={{ 
        marginBottom: 15, 
        color: '#2c3e50',
        fontSize: '16px',
        fontWeight: 600
      }}>
        Expenses ({details.expenses?.length || 0})
      </h4>
      
      {details.expenses && details.expenses.length > 0 ? (
        <div style={{ 
          maxHeight: details.expenses.length > 3 ? '400px' : 'auto',
          overflowY: details.expenses.length > 3 ? 'auto' : 'visible'
        }}>
          {details.expenses.map(expense => (
            <div key={expense.id}>
              {editingExpense?.id === expense.id ? (
                // Mobile Edit Mode
                <div style={{ 
                  background: 'white', 
                  padding: '16px',
                  marginBottom: '10px',
                  borderRadius: '8px',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
                  border: '1px solid #e2e8f0'
                }}>
                  <input
                    value={editingExpense.description}
                    onChange={(e) => setEditingExpense({...editingExpense, description: e.target.value})}
                    placeholder="Description"
                    style={{ 
                      width: '100%',
                      padding: '10px',
                      marginBottom: '10px',
                      border: '1px solid #e2e8f0',
                      borderRadius: '6px',
                      fontSize: '14px'
                    }}
                  />
                  <input
                    type="number"
                    value={editingExpense.amount}
                    onChange={(e) => setEditingExpense({...editingExpense, amount: parseFloat(e.target.value)})}
                    placeholder="Amount"
                    style={{ 
                      width: '100%',
                      padding: '10px',
                      marginBottom: '10px',
                      border: '1px solid #e2e8f0',
                      borderRadius: '6px',
                      fontSize: '14px'
                    }}
                  />
                  <select
                    value={editingExpense.category}
                    onChange={(e) => setEditingExpense({...editingExpense, category: e.target.value})}
                    style={{ 
                      width: '100%',
                      padding: '10px',
                      marginBottom: '10px',
                      border: '1px solid #e2e8f0',
                      borderRadius: '6px',
                      fontSize: '14px'
                    }}
                  >
                    <option value="material">Material</option>
                    <option value="labor">Labor</option>
                    <option value="other">Other</option>
                  </select>
                  <div style={{ fontSize: '12px', color: '#7f8c8d', marginBottom: '10px' }}>
                    {formatDateTime(expense.created_at)}
                  </div>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button 
                      onClick={() => handleUpdateExpense(editingExpense)}
                      style={{
                        flex: 1,
                        backgroundColor: '#3498db',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        padding: '10px',
                        fontSize: '14px',
                        cursor: 'pointer'
                      }}
                    >
                      Save
                    </button>
                    <button 
                      onClick={() => setEditingExpense(null)}
                      style={{
                        flex: 1,
                        backgroundColor: '#95a5a6',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        padding: '10px',
                        fontSize: '14px',
                        cursor: 'pointer'
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                // Mobile View Mode
                <div style={{ 
                  background: 'white', 
                  padding: '16px',
                  marginBottom: '10px',
                  borderRadius: '8px',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
                  border: '1px solid #e2e8f0'
                }}>
                  <div style={{ marginBottom: '8px' }}>
                    <p style={{ fontWeight: 600, fontSize: '15px', marginBottom: 4 }}>
                      {expense.description}
                    </p>
                    <p style={{ fontSize: '12px', color: '#7f8c8d' }}>
                      {expense.category}
                    </p>
                  </div>
                  
                  <div style={{ 
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '8px'
                  }}>
                    <p style={{ fontWeight: 600, fontSize: '16px', color: '#e74c3c' }}>
                      AED {Number(expense.amount).toLocaleString()}
                    </p>
                    <p style={{ fontSize: '11px', color: '#95a5a6' }}>
                      {formatDateTime(expense.created_at)}
                    </p>
                  </div>

                  <div style={{ 
                    display: 'flex', 
                    gap: '10px',
                    borderTop: '1px solid #e2e8f0',
                    paddingTop: '12px',
                    marginTop: '8px'
                  }}>
                    <button 
                      onClick={() => setEditingExpense(expense)}
                      style={{
                        flex: 1,
                        backgroundColor: '#f39c12',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        padding: '8px',
                        fontSize: '13px',
                        cursor: 'pointer'
                      }}
                    >
                      Edit
                    </button>
                    <button 
                      onClick={(e) => handleDeleteExpense(e, expense.id)}
                      style={{
                        flex: 1,
                        backgroundColor: '#e74c3c',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        padding: '8px',
                        fontSize: '13px',
                        cursor: 'pointer'
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <p style={{ 
          color: '#7f8c8d', 
          fontStyle: 'italic', 
          padding: '20px', 
          background: 'white', 
          borderRadius: '8px',
          textAlign: 'center',
          fontSize: '14px'
        }}>
          No expenses yet. Add your first expense below.
        </p>
      )}
    </div>
  );

  // Desktop Expenses View
  const DesktopExpensesView = () => (
    <div style={{ marginBottom: 20 }}>
      <h4 style={{ marginBottom: 15, color: '#2c3e50' }}>Expenses ({details.expenses?.length || 0})</h4>
      
      {details.expenses && details.expenses.length > 0 && (
        <div style={{ 
          display: 'grid',
          gridTemplateColumns: '2fr 1fr 1fr 1.5fr 1fr',
          gap: 10,
          padding: '10px 15px',
          background: '#e2e8f0',
          borderRadius: '6px 6px 0 0',
          fontWeight: 600,
          fontSize: 13,
          color: '#4a5568'
        }}>
          <div>Description / Category</div>
          <div>Amount</div>
          <div>Created Date</div>
          <div></div>
          <div>Actions</div>
        </div>
      )}
      
      {details.expenses && details.expenses.length > 0 ? (
        <div style={{ 
          maxHeight: details.expenses.length > 3 ? '300px' : 'auto',
          overflowY: details.expenses.length > 3 ? 'auto' : 'visible',
          border: details.expenses.length > 3 ? '1px solid #e2e8f0' : 'none',
          borderRadius: '0 0 6px 6px'
        }}>
          {details.expenses.map(expense => (
            <div key={expense.id}>
              {editingExpense?.id === expense.id ? (
                // Desktop Edit Mode
                <div style={{ 
                  background: 'white', 
                  padding: 15, 
                  marginBottom: 2, 
                  borderRadius: 0,
                  display: 'grid',
                  gridTemplateColumns: '2fr 1fr 1fr 1.5fr 1fr',
                  gap: 10,
                  alignItems: 'center',
                  borderBottom: '1px solid #e2e8f0'
                }}>
                  <input
                    value={editingExpense.description}
                    onChange={(e) => setEditingExpense({...editingExpense, description: e.target.value})}
                    style={{ padding: 8, border: '1px solid #e2e8f0', borderRadius: 4 }}
                  />
                  <input
                    type="number"
                    value={editingExpense.amount}
                    onChange={(e) => setEditingExpense({...editingExpense, amount: parseFloat(e.target.value)})}
                    style={{ padding: 8, border: '1px solid #e2e8f0', borderRadius: 4 }}
                  />
                  <select
                    value={editingExpense.category}
                    onChange={(e) => setEditingExpense({...editingExpense, category: e.target.value})}
                    style={{ padding: 8, border: '1px solid #e2e8f0', borderRadius: 4 }}
                  >
                    <option value="material">Material</option>
                    <option value="labor">Labor</option>
                    <option value="other">Other</option>
                  </select>
                  <div style={{ fontSize: 13, color: '#7f8c8d' }}>
                    {formatDateTime(expense.created_at)}
                  </div>
                  <div style={{ display: 'flex', gap: 5 }}>
                    <button 
                      onClick={() => handleUpdateExpense(editingExpense)}
                      style={{
                        backgroundColor: '#3498db',
                        color: 'white',
                        border: 'none',
                        borderRadius: 4,
                        padding: '5px 10px',
                        cursor: 'pointer'
                      }}
                    >
                      Save
                    </button>
                    <button 
                      onClick={() => setEditingExpense(null)}
                      style={{
                        backgroundColor: '#95a5a6',
                        color: 'white',
                        border: 'none',
                        borderRadius: 4,
                        padding: '5px 10px',
                        cursor: 'pointer'
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                // Desktop View Mode
                <div style={{ 
                  background: 'white', 
                  padding: 15, 
                  marginBottom: 2, 
                  borderRadius: 0,
                  display: 'grid',
                  gridTemplateColumns: '2fr 1fr 1fr 1.5fr 1fr',
                  gap: 10,
                  alignItems: 'center',
                  borderBottom: '1px solid #e2e8f0'
                }}>
                  <div>
                    <p style={{ fontWeight: 500, marginBottom: 2 }}>{expense.description}</p>
                    <p style={{ fontSize: 12, color: '#7f8c8d' }}>{expense.category}</p>
                  </div>
                  <div>
                    <p style={{ fontWeight: 600 }}>AED {Number(expense.amount).toLocaleString()}</p>
                  </div>
                  <div>
                    <p style={{ fontSize: 13, color: '#7f8c8d' }}>
                      {formatDateTime(expense.created_at)}
                    </p>
                  </div>
                  <div></div>
                  <div style={{ display: 'flex', gap: 5 }}>
                    <button 
                      onClick={() => setEditingExpense(expense)}
                      style={{
                        backgroundColor: '#f39c12',
                        color: 'white',
                        border: 'none',
                        borderRadius: 4,
                        padding: '5px 10px',
                        cursor: 'pointer'
                      }}
                    >
                      Edit
                    </button>
                    <button 
                      onClick={(e) => handleDeleteExpense(e, expense.id)}
                      style={{
                        backgroundColor: '#e74c3c',
                        color: 'white',
                        border: 'none',
                        borderRadius: 4,
                        padding: '5px 10px',
                        cursor: 'pointer'
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <p style={{ 
          color: '#7f8c8d', 
          fontStyle: 'italic', 
          marginBottom: 20, 
          padding: 15, 
          background: 'white', 
          borderRadius: 6 
        }}>
          No expenses yet. Add your first expense below.
        </p>
      )}
    </div>
  );

  return (
    <div style={{ 
      background: 'white', 
      borderRadius: '12px', 
      marginBottom: '15px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
      overflow: 'hidden',
      border: '1px solid #e2e8f0'
    }}>
      {/* Responsive Header - COMPLETELY UNCHANGED */}
      {isMobile ? <MobileHeader /> : <DesktopHeader />}

      {/* Expanded Details */}
      {open && details && (
        <div style={{ 
          padding: isMobile ? '16px' : '20px', 
          background: '#f8fafc',
          borderTop: '1px solid #e2e8f0'
        }}>
          {/* Project Info Summary - ADDED Expected Closing Date and Days Remaining HERE */}
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: isMobile ? '1fr' : 'repeat(4, 1fr)', 
            gap: '12px',
            marginBottom: '20px',
            background: 'white',
            padding: '15px',
            borderRadius: '8px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
          }}>
            <div>
              <p style={{ fontSize: '12px', color: '#7f8c8d', marginBottom: 4 }}>Client Name</p>
              <p style={{ fontWeight: 500, color: '#2c3e50', fontSize: '14px' }}>{details.client_name}</p>
            </div>
            <div>
              <p style={{ fontSize: '12px', color: '#7f8c8d', marginBottom: 4 }}>Mobile Number</p>
              <p style={{ fontWeight: 500, color: '#2c3e50', fontSize: '14px' }}>
                {formatMobileNumber(details.mobile_number)}
              </p>
            </div>
            <div>
              <p style={{ fontSize: '12px', color: '#7f8c8d', marginBottom: 4 }}>Expected Closing</p>
              <p style={{ fontWeight: 500, color: '#2c3e50', fontSize: '14px' }}>
                {details.expected_closing_date ? formatDateOnly(details.expected_closing_date) : 'Not set'}
              </p>
            </div>
            <div>
              <p style={{ fontSize: '12px', color: '#7f8c8d', marginBottom: 4 }}>Days Remaining</p>
              <p style={{ 
                fontWeight: 600, 
                color: details.expected_closing_date ? getDaysStatusColor(getRemainingDays(details.expected_closing_date)) : '#7f8c8d',
                fontSize: '14px',
                backgroundColor: details.expected_closing_date && getRemainingDays(details.expected_closing_date) < 0 ? '#fee' : 'transparent',
                padding: '2px 6px',
                borderRadius: '4px'
              }}>
                {details.expected_closing_date 
                  ? getDaysStatusText(getRemainingDays(details.expected_closing_date))
                  : 'No closing date'}
              </p>
            </div>
          </div>

          {/* Budget Summary Cards - UNCHANGED */}
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)', 
            gap: '12px',
            marginBottom: '20px'
          }}>
            <div style={{ background: 'white', padding: '15px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
              <p style={{ fontSize: '12px', color: '#7f8c8d', marginBottom: 5 }}>Estimated Budget</p>
              <p style={{ fontSize: isMobile ? '18px' : '20px', fontWeight: 600, color: '#2c3e50' }}>
                AED {Number(details.estimated_budget).toLocaleString()}
              </p>
            </div>
            <div style={{ background: 'white', padding: '15px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
              <p style={{ fontSize: '12px', color: '#7f8c8d', marginBottom: 5 }}>Total Expenses</p>
              <p style={{ fontSize: isMobile ? '18px' : '20px', fontWeight: 600, color: '#e74c3c' }}>
                AED {Number(details.total_expenses || 0).toLocaleString()}
              </p>
            </div>
            <div style={{ background: 'white', padding: '15px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
              <p style={{ fontSize: '12px', color: '#7f8c8d', marginBottom: 5 }}>Remaining Budget</p>
              <p style={{ 
                fontSize: isMobile ? '18px' : '20px', 
                fontWeight: 600, 
                color: Number(details.remaining_budget) < 0 ? '#e74c3c' : '#27ae60'
              }}>
                AED {Number(details.remaining_budget || 0).toLocaleString()}
              </p>
            </div>
          </div>

          {/* Responsive Expenses Section - UNCHANGED */}
          {isMobile ? <MobileExpensesView /> : <DesktopExpensesView />}

          {/* Add Expense Form - UNCHANGED */}
          <div onClick={(e) => e.stopPropagation()}>
            <ExpenseForm 
              projectId={project.id} 
              refresh={handleAddExpenseRefresh} 
            />
          </div>
        </div>
      )}
    </div>
  );
}