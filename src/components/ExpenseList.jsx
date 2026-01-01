import { useApp } from '../context/AppContext';
import { calculateSplitAmounts } from '../utils/calculations';
import { getUserInitials } from '../utils/colors';
import './ExpenseList.css';

const ExpenseList = ({ onEditExpense }) => {
  const { selectedGroup, groupExpenses, users, deleteExpense } = useApp();
  
  if (!selectedGroup) {
    return null;
  }
  
  const getUserName = (userId) => {
    const user = users.find(u => u.id === userId);
    return user?.name || 'Unknown';
  };
  
  const getUserColor = (userId) => {
    const user = users.find(u => u.id === userId);
    return user?.color || '#6b7280';
  };
  
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    const timeStr = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    
    if (diffDays === 0) return `Today at ${timeStr}`;
    if (diffDays === 1) return `Yesterday at ${timeStr}`;
    if (diffDays < 7) return `${diffDays} days ago at ${timeStr}`;
    
    const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    return `${dateStr} at ${timeStr}`;
  };
  
  const getSplitTypeLabel = (type) => {
    const labels = {
      equal: 'Split equally',
      unequal: 'Split unequally',
      percentage: 'Split by percentage',
      shares: 'Split by shares'
    };
    return labels[type] || type;
  };
  
  // Sort expenses by date (newest first)
  const sortedExpenses = [...groupExpenses].sort((a, b) => 
    new Date(b.date) - new Date(a.date)
  );
  
  return (
    <div className="expense-list">
      <div className="expense-list-header">
        <h2>Expenses</h2>
        <span className="expense-count">{groupExpenses.length} total</span>
      </div>
      
      {groupExpenses.length === 0 ? (
        <div className="empty-state">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M12 6v6m0 0v6m0-6h6m-6 0H6"/>
          </svg>
          <h3>No expenses yet</h3>
          <p>Click "Add Expense" to create your first expense</p>
        </div>
      ) : (
        <div className="expenses">
          {sortedExpenses.map(expense => {
            const splitAmounts = calculateSplitAmounts(
              expense.amount,
              expense.splitType,
              expense.splits,
              expense.splits.map(s => s.userId)
            );
            
            return (
              <div key={expense.id} className="expense-card">
                <div className="expense-card-header">
                  <div className="expense-date">{formatDate(expense.date)}</div>
                  <div className="expense-actions">
                    <button 
                      className="expense-edit"
                      onClick={() => onEditExpense(expense)}
                      title="Edit expense"
                    >
                      <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z"/>
                      </svg>
                    </button>
                    <button 
                      className="expense-delete"
                      onClick={() => {
                        if (confirm('Delete this expense?')) {
                          deleteExpense(expense.id);
                        }
                      }}
                      title="Delete expense"
                    >
                      ×
                    </button>
                  </div>
                </div>
                
                <div className="expense-card-body">
                  <div className="expense-info">
                    <h3 className="expense-description">{expense.description}</h3>
                    {expense.notes && (
                      <p className="expense-notes">{expense.notes}</p>
                    )}
                    <div className="expense-amount">₹{expense.amount.toFixed(2)}</div>
                  </div>
                  
                  <div className="expense-details">
                    <div className="expense-detail-row">
                      <span className="detail-label">Paid by:</span>
                      <div className="detail-value">
                        {expense.paidBy.map((payer, index) => (
                          <span key={index}>
                            {getUserName(payer.userId)} (₹{payer.amount.toFixed(2)})
                            {index < expense.paidBy.length - 1 && ', '}
                          </span>
                        ))}
                      </div>
                    </div>
                    
                    <div className="expense-detail-row">
                      <span className="detail-label">{getSplitTypeLabel(expense.splitType)}:</span>
                      <div className="detail-value participants">
                        {splitAmounts.map((split, index) => (
                          <div key={index} className="participant">
                            <div 
                              className="participant-avatar" 
                              style={{ background: getUserColor(split.userId) }}
                            >
                              {getUserInitials(getUserName(split.userId))}
                            </div>
                            <span className="participant-name">{getUserName(split.userId)}</span>
                            <span className="participant-amount">₹{split.amount.toFixed(2)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ExpenseList;
