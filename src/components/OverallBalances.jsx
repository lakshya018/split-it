import { useApp } from '../context/AppContext';
import { calculateBalances, simplifyBalances } from '../utils/calculations';
import { getUserInitials } from '../utils/colors';
import './OverallBalances.css';

const OverallBalances = () => {
  const { users, groups, expenses, settlements } = useApp();
  
  // Calculate overall balances across all groups for each user
  const calculateOverallBalances = () => {
    const overallBalances = {};
    
    // Initialize all users
    users.forEach(user => {
      overallBalances[user.id] = 0;
    });
    
    // Process each group's expenses and settlements
    groups.forEach(group => {
      const groupExpenses = expenses.filter(e => e.groupId === group.id);
      const groupSettlements = settlements.filter(s => s.groupId === group.id);
      
      const groupBalances = calculateBalances(
        groupExpenses,
        groupSettlements,
        group.memberIds
      );
      
      // Add to overall balances
      Object.entries(groupBalances).forEach(([userId, balance]) => {
        if (overallBalances[userId] !== undefined) {
          overallBalances[userId] += balance;
        }
      });
    });
    
    // Round all balances
    Object.keys(overallBalances).forEach(userId => {
      overallBalances[userId] = Math.round(overallBalances[userId] * 100) / 100;
    });
    
    return overallBalances;
  };
  
  const overallBalances = calculateOverallBalances();
  const simplifiedTransactions = simplifyBalances(overallBalances);
  
  // Get users who have non-zero balances
  const activeUsers = users.filter(user => 
    Math.abs(overallBalances[user.id] || 0) > 0.01
  );
  
  const getUserName = (userId) => {
    const user = users.find(u => u.id === userId);
    return user?.name || 'Unknown';
  };
  
  const getUserColor = (userId) => {
    const user = users.find(u => u.id === userId);
    return user?.color || '#6b7280';
  };
  
  if (users.length === 0) {
    return (
      <div className="overall-balances">
        <div className="overall-intro">
          <p>View your complete financial picture across all groups. See who owes you money and who you need to pay.</p>
        </div>
        <div className="empty-state-large">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/>
          </svg>
          <h3>No users yet</h3>
          <p>Create users to see overall balances across all groups.</p>
        </div>
      </div>
    );
  }
  
  if (expenses.length === 0) {
    return (
      <div className="overall-balances">
        <div className="overall-intro">
          <p>View your complete financial picture across all groups. See who owes you money and who you need to pay.</p>
        </div>
        <div className="empty-state-large">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M9 8h6m-5 0a3 3 0 110 6H9l3 3m-3-6h6m6 1a9 9 0 11-18 0 9 9 0 0118 0z"/>
          </svg>
          <h3>No expenses yet</h3>
          <p>Add expenses in your groups to see overall balances.</p>
        </div>
      </div>
    );
  }
  
  return (
    <div className="overall-balances">
      <div className="overall-intro">
        <p>View your complete financial picture across all groups. See who owes you money and who you need to pay.</p>
      </div>
      
      {/* User Summary Cards */}
      <div className="overall-summary-cards">
        {activeUsers.map(user => {
          const balance = overallBalances[user.id] || 0;
          
          // Find who this user needs to settle with
          const userTransactions = simplifiedTransactions.filter(
            t => t.from === user.id || t.to === user.id
          );
          
          return (
            <div key={user.id} className="overall-user-card">
              <div className="overall-user-header">
                <div className="user-avatar-medium" style={{ background: user.color }}>
                  {getUserInitials(user.name)}
                </div>
                <div className="overall-user-info">
                  <h3>{user.name}</h3>
                  <div className={`overall-balance ${balance > 0.01 ? 'positive' : balance < -0.01 ? 'negative' : 'settled'}`}>
                    {balance > 0.01 ? (
                      <>gets back ₹{balance.toFixed(2)}</>
                    ) : balance < -0.01 ? (
                      <>owes ₹{Math.abs(balance).toFixed(2)}</>
                    ) : (
                      <>settled up</>
                    )}
                  </div>
                </div>
              </div>
              
              {userTransactions.length > 0 && (
                <div className="overall-user-transactions">
                  <div className="transactions-label">Needs to settle:</div>
                  {userTransactions.map((transaction, index) => (
                    <div key={index} className="transaction-detail">
                      {transaction.from === user.id ? (
                        <>
                          Pay <span className="transaction-amount">₹{transaction.amount.toFixed(2)}</span> to{' '}
                          <span className="transaction-user">{getUserName(transaction.to)}</span>
                        </>
                      ) : (
                        <>
                          Receive <span className="transaction-amount">₹{transaction.amount.toFixed(2)}</span> from{' '}
                          <span className="transaction-user">{getUserName(transaction.from)}</span>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
      
      {/* All Settlements Needed */}
      {simplifiedTransactions.length > 0 && (
        <div className="overall-settlements-section">
          <h3>All settlements needed</h3>
          <div className="overall-settlements-list">
            {simplifiedTransactions.map((transaction, index) => (
              <div key={index} className="overall-settlement-item">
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
      
      {simplifiedTransactions.length === 0 && activeUsers.length === 0 && (
        <div className="empty-state-large">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
          </svg>
          <h3>Everyone is settled up!</h3>
          <p>All balances are clear across all groups. 🎉</p>
        </div>
      )}
    </div>
  );
};

export default OverallBalances;
