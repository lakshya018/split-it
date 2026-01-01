import { useApp } from '../context/AppContext';
import { calculateBalances, simplifyBalances } from '../utils/calculations';
import { getUserInitials } from '../utils/colors';
import './BalanceSummary.css';

const BalanceSummary = ({ onOpenSettlementModal }) => {
  const { selectedGroup, groupExpenses, groupSettlements, users } = useApp();
  
  if (!selectedGroup) {
    return (
      <div className="balance-summary">
        <div className="empty-state-large">
          <h3>No group selected</h3>
          <p>Create a group and add members to get started</p>
        </div>
      </div>
    );
  }
  
  const balances = calculateBalances(
    groupExpenses, 
    groupSettlements, 
    selectedGroup.memberIds
  );
  
  const simplifiedTransactions = simplifyBalances(balances);
  
  const getUserName = (userId) => {
    const user = users.find(u => u.id === userId);
    return user?.name || 'Unknown';
  };
  
  const getUserColor = (userId) => {
    const user = users.find(u => u.id === userId);
    return user?.color || '#6b7280';
  };
  
  const groupMembers = users.filter(u => selectedGroup.memberIds.includes(u.id));
  
  return (
    <div className="balance-summary">
      <div className="balance-header">
        <h2>Balances</h2>
        {simplifiedTransactions.length > 0 && (
          <button 
            className="btn btn-secondary btn-small"
            onClick={onOpenSettlementModal}
          >
            Settle Up
          </button>
        )}
      </div>
      
      {groupMembers.length === 0 ? (
        <div className="empty-state-small">
          <p>No members in this group</p>
        </div>
      ) : groupExpenses.length === 0 ? (
        <div className="empty-state-small">
          <p>No expenses yet. Add an expense to see balances.</p>
        </div>
      ) : (
        <>
          {/* Individual Balances */}
          <div className="balance-cards">
            {groupMembers.map(user => {
              const balance = balances[user.id] || 0;
              
              return (
                <div key={user.id} className="balance-card">
                  <div className="balance-card-header">
                    <div className="user-avatar-small" style={{ background: user.color }}>
                      {getUserInitials(user.name)}
                    </div>
                    <span className="balance-card-name">{user.name}</span>
                  </div>
                  <div className={`balance-amount ${balance > 0.01 ? 'positive' : balance < -0.01 ? 'negative' : 'settled'}`}>
                    {balance > 0.01 ? (
                      <>gets back ₹{balance.toFixed(2)}</>
                    ) : balance < -0.01 ? (
                      <>owes ₹{Math.abs(balance).toFixed(2)}</>
                    ) : (
                      <>settled up</>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          
          {/* Suggested Settlements */}
          {simplifiedTransactions.length > 0 && (
            <div className="settlements-section">
              <h3>Suggested settlements</h3>
              <div className="settlements-list">
                {simplifiedTransactions.map((transaction, index) => (
                  <div key={index} className="settlement-item">
                    <div className="settlement-from">
                      <div 
                        className="user-avatar-tiny" 
                        style={{ background: getUserColor(transaction.from) }}
                      >
                        {getUserInitials(getUserName(transaction.from))}
                      </div>
                      <span>{getUserName(transaction.from)}</span>
                    </div>
                    
                    <div className="settlement-arrow">
                      <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M12.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd"/>
                      </svg>
                      <span className="settlement-amount">₹{transaction.amount.toFixed(2)}</span>
                    </div>
                    
                    <div className="settlement-to">
                      <div 
                        className="user-avatar-tiny" 
                        style={{ background: getUserColor(transaction.to) }}
                      >
                        {getUserInitials(getUserName(transaction.to))}
                      </div>
                      <span>{getUserName(transaction.to)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default BalanceSummary;
