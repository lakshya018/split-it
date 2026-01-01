import { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import Modal from './Modal';
import './GroupModal.css';

const GroupModal = ({ isOpen, onClose, editGroup = null }) => {
  const { users, addGroup, updateGroup, expenses } = useApp();
  const [name, setName] = useState('');
  const [selectedUserIds, setSelectedUserIds] = useState([]);
  const [error, setError] = useState('');
  const isEditMode = editGroup !== null;
  
  // Initialize form with existing group data when editing
  useEffect(() => {
    if (isEditMode && editGroup) {
      setName(editGroup.name);
      setSelectedUserIds(editGroup.memberIds);
    } else {
      setName('');
      setSelectedUserIds([]);
    }
    setError('');
  }, [isEditMode, editGroup, isOpen]);
  
  const toggleUser = (userId) => {
    // Check if user can be removed (only in edit mode)
    if (isEditMode && selectedUserIds.includes(userId)) {
      const hasExpenses = expenses.some(expense => 
        expense.groupId === editGroup.id &&
        (expense.paidBy.some(p => p.userId === userId) || 
         expense.splits.some(s => s.userId === userId))
      );
      
      if (hasExpenses) {
        setError(`Cannot remove ${users.find(u => u.id === userId)?.name}. This user has expenses in the group.`);
        return;
      }
    }
    
    setSelectedUserIds(prev => 
      prev.includes(userId)
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
    setError('');
  };
  
  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!name.trim()) {
      setError('Group name is required');
      return;
    }
    
    if (selectedUserIds.length === 0) {
      setError('Select at least one member');
      return;
    }
    
    if (isEditMode) {
      updateGroup(editGroup.id, { name: name.trim(), memberIds: selectedUserIds });
    } else {
      addGroup(name, selectedUserIds);
    }
    
    setName('');
    setSelectedUserIds([]);
    setError('');
    onClose();
  };
  
  const handleClose = () => {
    setName('');
    setSelectedUserIds([]);
    setError('');
    onClose();
  };
  
  return (
    <Modal isOpen={isOpen} onClose={handleClose} title={isEditMode ? 'Edit Group' : 'Create Group'} size="small">
      <form onSubmit={handleSubmit} className="group-form">
        <div className="form-group">
          <label htmlFor="group-name">Group Name</label>
          <input
            id="group-name"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError('');
            }}
            placeholder="Enter group name"
            autoFocus
          />
        </div>
        
        <div className="form-group">
          <label>Members</label>
          {users.length === 0 ? (
            <p className="empty-state">No users available. Create users first.</p>
          ) : (
            <div className="user-selection-list">
              {users.map(user => (
                <label key={user.id} className="user-checkbox">
                  <input
                    type="checkbox"
                    checked={selectedUserIds.includes(user.id)}
                    onChange={() => {
                      toggleUser(user.id);
                      setError('');
                    }}
                  />
                  <span className="user-avatar" style={{ background: user.color }}>
                    {user.name[0].toUpperCase()}
                  </span>
                  <span>{user.name}</span>
                </label>
              ))}
            </div>
          )}
          {error && <span className="error-message">{error}</span>}
        </div>
        
        <div className="form-actions">
          <button type="button" onClick={handleClose} className="btn btn-secondary">
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={users.length === 0}>
            {isEditMode ? 'Save Changes' : 'Create Group'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default GroupModal;
