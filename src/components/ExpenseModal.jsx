import { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import Modal from './Modal';
import { validateExpense, getSplitSummary, getPaidSummary } from '../utils/calculations';
import './ExpenseModal.css';

const ExpenseModal = ({ isOpen, onClose, editExpense = null }) => {
  const { selectedGroup, users, addExpense, updateExpense } = useApp();
  const isEditMode = editExpense !== null;
  
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [notes, setNotes] = useState('');
  const [paidBy, setPaidBy] = useState([]);
  const [splitType, setSplitType] = useState('equal');
  const [splits, setSplits] = useState([]);
  const [selectedParticipants, setSelectedParticipants] = useState([]);
  
  const [validation, setValidation] = useState({ isValid: false, errors: {} });
  
  // Initialize form with expense data when editing
  useEffect(() => {
    if (isEditMode && editExpense && isOpen) {
      setDescription(editExpense.description);
      setAmount(editExpense.amount.toString());
      setNotes(editExpense.notes || '');
      setPaidBy(editExpense.paidBy.map(p => ({ ...p, amount: p.amount.toString() })));
      setSplitType(editExpense.splitType);
      setSplits(editExpense.splits.map(s => ({ ...s, value: s.value.toString() })));
      setSelectedParticipants(editExpense.splits.map(s => s.userId));
    } else if (!isEditMode && selectedGroup && isOpen) {
      const memberIds = selectedGroup.memberIds;
      setSelectedParticipants(memberIds);
      
      // Initialize paidBy with first member
      if (memberIds.length > 0 && paidBy.length === 0) {
        setPaidBy([{ userId: memberIds[0], amount: '' }]);
      }
      
      // Initialize splits based on split type
      initializeSplits(memberIds, splitType);
    }
  }, [selectedGroup, isOpen, isEditMode, editExpense]);
  
  // Re-initialize splits when split type changes (only in create mode)
  useEffect(() => {
    if (!isEditMode && selectedGroup && isOpen && selectedParticipants.length > 0) {
      initializeSplits(selectedParticipants, splitType);
    }
  }, [splitType]);
  
  const initializeSplits = (participantIds, type) => {
    if (type === 'equal') {
      setSplits(participantIds.map(id => ({ userId: id, value: 0 })));
    } else if (type === 'unequal') {
      setSplits(participantIds.map(id => ({ userId: id, value: '' })));
    } else if (type === 'percentage') {
      setSplits(participantIds.map(id => ({ userId: id, value: '' })));
    } else if (type === 'shares') {
      setSplits(participantIds.map(id => ({ userId: id, value: 1 })));
    }
  };
  
  // Validate on every change
  useEffect(() => {
    const expense = {
      description,
      amount: parseFloat(amount) || 0,
      notes,
      paidBy: paidBy.map(p => ({ ...p, amount: parseFloat(p.amount) || 0 })),
      splitType,
      splits: splits.map(s => ({ ...s, value: parseFloat(s.value) || 0 }))
    };
    
    const result = validateExpense(expense, splitType, splits, selectedParticipants);
    setValidation(result);
  }, [description, amount, notes, paidBy, splitType, splits, selectedParticipants]);
  
  const handleAmountChange = (value) => {
    setAmount(value);
    
    // Auto-distribute to first payer if only one
    if (paidBy.length === 1) {
      setPaidBy([{ ...paidBy[0], amount: value }]);
    }
  };
  
  const handlePaidByChange = (index, field, value) => {
    const updated = [...paidBy];
    updated[index] = { ...updated[index], [field]: value };
    setPaidBy(updated);
  };
  
  const addPayer = () => {
    const availableUsers = selectedGroup.memberIds.filter(
      id => !paidBy.some(p => p.userId === id)
    );
    
    if (availableUsers.length > 0) {
      setPaidBy([...paidBy, { userId: availableUsers[0], amount: '' }]);
    }
  };
  
  const removePayer = (index) => {
    setPaidBy(paidBy.filter((_, i) => i !== index));
  };
  
  const handleSplitChange = (userId, value) => {
    setSplits(splits.map(s => s.userId === userId ? { ...s, value } : s));
  };
  
  const toggleParticipant = (userId) => {
    if (selectedParticipants.includes(userId)) {
      const newParticipants = selectedParticipants.filter(id => id !== userId);
      setSelectedParticipants(newParticipants);
      setSplits(splits.filter(s => s.userId !== userId));
    } else {
      const newParticipants = [...selectedParticipants, userId];
      setSelectedParticipants(newParticipants);
      
      // Add to splits
      if (splitType === 'equal') {
        setSplits([...splits, { userId, value: 0 }]);
      } else if (splitType === 'unequal' || splitType === 'percentage') {
        setSplits([...splits, { userId, value: '' }]);
      } else if (splitType === 'shares') {
        setSplits([...splits, { userId, value: 1 }]);
      }
    }
  };
  
  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!validation.isValid) return;
    
    const expenseData = {
      groupId: selectedGroup.id,
      description: description.trim(),
      amount: parseFloat(amount),
      notes: notes.trim(),
      date: new Date().toISOString(),
      paidBy: paidBy.map(p => ({ 
        userId: p.userId, 
        amount: parseFloat(p.amount) 
      })),
      splitType,
      splits: splits.map(s => ({ 
        userId: s.userId, 
        value: parseFloat(s.value) || 0 
      }))
    };
    
    if (isEditMode) {
      updateExpense(editExpense.id, expenseData);
    } else {
      addExpense(expenseData);
    }
    
    handleClose();
  };
  
  const handleClose = () => {
    setDescription('');
    setAmount('');
    setNotes('');
    setPaidBy([]);
    setSplits([]);
    setSelectedParticipants([]);
    setValidation({ isValid: false, errors: {} });
    onClose();
  };
  
  if (!selectedGroup) return null;
  
  const groupMembers = users.filter(u => selectedGroup.memberIds.includes(u.id));
  const paidSummary = getPaidSummary(amount, paidBy);
  const splitSummary = getSplitSummary(amount, splitType, splits);
  
  return (
    <Modal isOpen={isOpen} onClose={handleClose} title={isEditMode ? 'Edit Expense' : 'Add Expense'} size="large">
      <form onSubmit={handleSubmit} className="expense-form">
        {/* Header: Description and Amount */}
        <div className="expense-header">
          <div className="form-group">
            <label htmlFor="description">Description</label>
            <input
              id="description"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What was this expense for?"
              autoFocus
            />
            {validation.errors.description && (
              <span className="error-message">{validation.errors.description}</span>
            )}
          </div>
          
          <div className="form-group">
            <label htmlFor="amount">Amount</label>
            <input
              id="amount"
              type="number"
              step="0.01"
              min="0"
              value={amount}
              onChange={(e) => handleAmountChange(e.target.value)}
              placeholder="0.00"
            />
            {validation.errors.amount && (
              <span className="error-message">{validation.errors.amount}</span>
            )}
          </div>
        </div>
        
        {/* Notes Field */}
        <div className="form-group">
          <label htmlFor="notes">Notes (optional)</label>
          <textarea
            id="notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Add any additional details..."
            rows="2"
            className="notes-textarea"
          />
        </div>
        
        {/* Section 1: Paid By */}
        <div className="expense-section">
          <div className="section-header">
            <h3>Paid by</h3>
            <button 
              type="button" 
              className="btn-link"
              onClick={addPayer}
              disabled={paidBy.length >= groupMembers.length}
            >
              + Add payer
            </button>
          </div>
          
          <div className="payers-list">
            {paidBy.map((payer, index) => (
              <div key={index} className="payer-row">
                <select
                  value={payer.userId}
                  onChange={(e) => handlePaidByChange(index, 'userId', e.target.value)}
                >
                  {groupMembers.map(user => (
                    <option 
                      key={user.id} 
                      value={user.id}
                      disabled={paidBy.some((p, i) => i !== index && p.userId === user.id)}
                    >
                      {user.name}
                    </option>
                  ))}
                </select>
                
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={payer.amount}
                  onChange={(e) => handlePaidByChange(index, 'amount', e.target.value)}
                  placeholder="0.00"
                />
                
                {paidBy.length > 1 && (
                  <button 
                    type="button" 
                    className="btn-icon"
                    onClick={() => removePayer(index)}
                  >
                    ×
                  </button>
                )}
              </div>
            ))}
          </div>
          
          {!paidSummary.isValid && paidSummary.total > 0 && (
            <div className={`validation-summary ${paidSummary.remaining > 0 ? 'warning' : 'error'}`}>
              {paidSummary.remaining > 0 
                ? `Remaining to be paid: ₹${paidSummary.remaining.toFixed(2)}`
                : `Overpaid by: ₹${Math.abs(paidSummary.remaining).toFixed(2)}`
              }
            </div>
          )}
          
          {validation.errors.paidBy && (
            <span className="error-message">{validation.errors.paidBy}</span>
          )}
        </div>
        
        {/* Section 2: Split Type */}
        <div className="expense-section">
          <h3>Split type</h3>
          <div className="split-type-tabs">
            <button
              type="button"
              className={`tab ${splitType === 'equal' ? 'active' : ''}`}
              onClick={() => {
                setSplitType('equal');
                initializeSplits(selectedParticipants, 'equal');
              }}
            >
              Equal
            </button>
            <button
              type="button"
              className={`tab ${splitType === 'unequal' ? 'active' : ''}`}
              onClick={() => {
                setSplitType('unequal');
                initializeSplits(selectedParticipants, 'unequal');
              }}
            >
              Unequal
            </button>
            <button
              type="button"
              className={`tab ${splitType === 'percentage' ? 'active' : ''}`}
              onClick={() => {
                setSplitType('percentage');
                initializeSplits(selectedParticipants, 'percentage');
              }}
            >
              Percentage
            </button>
            <button
              type="button"
              className={`tab ${splitType === 'shares' ? 'active' : ''}`}
              onClick={() => {
                setSplitType('shares');
                initializeSplits(selectedParticipants, 'shares');
              }}
            >
              Shares
            </button>
          </div>
        </div>
        
        {/* Section 3: Split Between */}
        <div className="expense-section">
          <h3>Split between</h3>
          
          <div className="participants-list">
            {groupMembers.map(user => {
              const isSelected = selectedParticipants.includes(user.id);
              const split = splits.find(s => s.userId === user.id);
              
              return (
                <div key={user.id} className={`participant-row ${isSelected ? 'selected' : ''}`}>
                  <label className="participant-info">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleParticipant(user.id)}
                    />
                    <span className="user-avatar" style={{ background: user.color }}>
                      {user.name[0].toUpperCase()}
                    </span>
                    <span>{user.name}</span>
                  </label>
                  
                  {isSelected && splitType !== 'equal' && (
                    <input
                      type="number"
                      step={splitType === 'percentage' ? '0.01' : '0.01'}
                      min="0"
                      value={split?.value || ''}
                      onChange={(e) => handleSplitChange(user.id, e.target.value)}
                      placeholder={splitType === 'percentage' ? '0.00%' : splitType === 'shares' ? '1' : '0.00'}
                      className="split-input"
                    />
                  )}
                </div>
              );
            })}
          </div>
          
          {splitType === 'unequal' && splitSummary && !splitSummary.isValid && (
            <div className={`validation-summary ${splitSummary.remaining > 0 ? 'warning' : 'error'}`}>
              {splitSummary.remaining > 0 
                ? `Remaining to split: ₹${splitSummary.remaining.toFixed(2)}`
                : `Over-allocated by: ₹${Math.abs(splitSummary.remaining).toFixed(2)}`
              }
            </div>
          )}
          
          {splitType === 'percentage' && splitSummary && !splitSummary.isValid && (
            <div className={`validation-summary ${splitSummary.remaining > 0 ? 'warning' : 'error'}`}>
              {splitSummary.remaining > 0 
                ? `Remaining: ${splitSummary.remaining.toFixed(2)}%`
                : `Over 100% by: ${Math.abs(splitSummary.remaining).toFixed(2)}%`
              }
            </div>
          )}
          
          {validation.errors.splits && (
            <span className="error-message">{validation.errors.splits}</span>
          )}
        </div>
        
        {/* Actions */}
        <div className="form-actions">
          <button type="button" onClick={handleClose} className="btn btn-secondary">
            Cancel
          </button>
          <button 
            type="submit" 
            className="btn btn-primary"
            disabled={!validation.isValid}
          >
            {isEditMode ? 'Save Changes' : 'Add Expense'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default ExpenseModal;
