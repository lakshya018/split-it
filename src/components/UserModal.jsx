import { useState } from 'react';
import { useApp } from '../context/AppContext';
import Modal from './Modal';
import './UserModal.css';

const UserModal = ({ isOpen, onClose }) => {
  const { addUser } = useApp();
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  
  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!name.trim()) {
      setError('Name is required');
      return;
    }
    
    addUser(name);
    setName('');
    setError('');
    onClose();
  };
  
  const handleClose = () => {
    setName('');
    setError('');
    onClose();
  };
  
  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Add User" size="small">
      <form onSubmit={handleSubmit} className="user-form">
        <div className="form-group">
          <label htmlFor="user-name">Name</label>
          <input
            id="user-name"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError('');
            }}
            placeholder="Enter name"
            autoFocus
          />
          {error && <span className="error-message">{error}</span>}
        </div>
        
        <div className="form-actions">
          <button type="button" onClick={handleClose} className="btn btn-secondary">
            Cancel
          </button>
          <button type="submit" className="btn btn-primary">
            Add User
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default UserModal;
