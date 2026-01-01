import { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import Modal from './Modal';
import { calculateBalances, simplifyBalances } from '../utils/calculations';
import { getUserInitials } from '../utils/colors';
import './SettlementModal.css';

const SettlementModal = ({ isOpen, onClose }) => {
  const { selectedGroup, groupExpenses, groupSettlements, users, addSettlement } = useApp();
  
  const [fromUserId, setFromUserId] = useState('');
  const [toUserId, setToUserId] = useState('');
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');
  
  useEffect(() => {
    if (isOpen && selectedGroup) {
      // Pre-populate with suggested settlement
      const balances = calculateBalances(
        groupExpenses,
        groupSettlements,
        selectedGroup.memberIds
      );
      
      const suggested = simplifyBalances(balances);
      
      if (suggested.length > 0) {
        setFromUserId(suggested[0].from);
        setToUserId(suggested[0].to);
        setAmount(suggested[0].amount.toString());
      }
    }
  }, [isOpen, selectedGroup, groupExpenses, groupSettlements]);
  
  const handleSubmit = (e) => {
    e.preventDefault();
    
    const settlementAmount = parseFloat(amount);
    
    if (!fromUserId || !toUserId) {
      setError('Please select both users');
      return;
    }
    
    if (fromUserId === toUserId) {
      setError('Cannot settle with the same user');
      return;
    }
    
    if (!settlementAmount || settlementAmount <= 0) {
      setError('Amount must be greater than 0');
      return;
    }
    
    addSettlement({
      groupId: selectedGroup.id,
      from: fromUserId,
      to: toUserId,
      amount: settlementAmount
    });
    
    handleClose();
  };
  
  const handleClose = () => {
    setFromUserId('');
    setToUserId('');
    setAmount('');
    setError('');
    onClose();
  };
  
  if (!selectedGroup) return null;
  
  const groupMembers = users.filter(u => selectedGroup.memberIds.includes(u.id));
  const balances = calculateBalances(groupExpenses, groupSettlements, selectedGroup.memberIds);
  const suggestedSettlements = simplifyBalances(balances);
  
  const getUserName = (userId) => {
    const user = users.find(u => u.id === userId);
    return user?.name || 'Unknown';
  };
  
  const getUserColor = (userId) => {
    const user = users.find(u => u.id === userId);
    return user?.color || '#6b7280';
  };
  
  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Record Settlement" size="medium">
      <div className="settlement-form-container">
        {suggestedSettlements.length > 0 && (
          <div className="suggested-settlements">
            <h4>Suggested settlements:</h4>
            <div className="suggestion-list">
              {suggestedSettlements.map((settlement, index) => (
                <button
                  key={index}
                  type="button"
                  className="suggestion-item"
                  onClick={() => {
                    setFromUserId(settlement.from);
                    setToUserId(settlement.to);
                    setAmount(settlement.amount.toString());
                    setError('');
                  }}
                >
                  <div className="suggestion-users">
                    <div 
                      className="user-avatar-tiny" 
                      style={{ background: getUserColor(settlement.from) }}
                    >
                      {getUserInitials(getUserName(settlement.from))}
                    </div>
                    <span>{getUserName(settlement.from)}</span>
                    <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M12.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd"/>
                    </svg>
                    <div 
                      className="user-avatar-tiny" 
                      style={{ background: getUserColor(settlement.to) }}
                    >
                      {getUserInitials(getUserName(settlement.to))}
                    </div>
                    <span>{getUserName(settlement.to)}</span>
                  </div>
                  <span className="suggestion-amount">₹{settlement.amount.toFixed(2)}</span>
                </button>
              ))}
            </div>
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="settlement-form">
          <div className="form-group">
            <label htmlFor="from-user">From</label>
            <select
              id="from-user"
              value={fromUserId}
              onChange={(e) => {
                setFromUserId(e.target.value);
                setError('');
              }}
            >
              <option value="">Select user</option>
              {groupMembers.map(user => (
                <option key={user.id} value={user.id}>
                  {user.name}
                </option>
              ))}
            </select>
          </div>
          
          <div className="form-group">
            <label htmlFor="to-user">To</label>
            <select
              id="to-user"
              value={toUserId}
              onChange={(e) => {
                setToUserId(e.target.value);
                setError('');
              }}
            >
              <option value="">Select user</option>
              {groupMembers.map(user => (
                <option key={user.id} value={user.id}>
                  {user.name}
                </option>
              ))}
            </select>
          </div>
          
          <div className="form-group">
            <label htmlFor="settlement-amount">Amount</label>
            <input
              id="settlement-amount"
              type="number"
              step="0.01"
              min="0"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                setError('');
              }}
              placeholder="0.00"
            />
          </div>
          
          {error && <span className="error-message">{error}</span>}
          
          <div className="form-actions">
            <button type="button" onClick={handleClose} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Record Settlement
            </button>
          </div>
        </form>
      </div>
    </Modal>
  );
};

export default SettlementModal;
