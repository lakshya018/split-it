import { useApp } from '../context/AppContext';
import { useTheme } from '../context/ThemeContext';
import { getUserInitials } from '../utils/colors';
import './Sidebar.css';

const Sidebar = ({ onOpenUserModal, onOpenGroupModal, onEditGroup, currentView, onViewChange }) => {
  const { users, groups, selectedGroupId, setSelectedGroupId, deleteUser, deleteGroup, exportData, importData } = useApp();
  const { theme, toggleTheme } = useTheme();
  
  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          try {
            const data = JSON.parse(event.target.result);
            const result = importData(data);
            if (result.success) {
              alert('Data imported successfully!');
            } else {
              alert('Import failed: ' + result.error);
            }
          } catch (error) {
            alert('Invalid file format');
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };
  
  const handleViewChange = (view) => {
    onViewChange(view);
    if (view === 'groups' && groups.length > 0 && !selectedGroupId) {
      setSelectedGroupId(groups[0].id);
    }
  };
  
  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h1>Splitwise</h1>
        <button 
          className="theme-toggle" 
          onClick={toggleTheme}
          title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
        >
          {theme === 'light' ? (
            <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
              <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z"/>
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" clipRule="evenodd"/>
            </svg>
          )}
        </button>
      </div>
      
      {/* Navigation */}
      <div className="sidebar-nav">
        <button 
          className={`nav-button ${currentView === 'groups' ? 'active' : ''}`}
          onClick={() => handleViewChange('groups')}
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
            <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3 3 0 013.75-2.906z"/>
          </svg>
          Groups
        </button>
        <button 
          className={`nav-button ${currentView === 'overall' ? 'active' : ''}`}
          onClick={() => handleViewChange('overall')}
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
            <path d="M8.433 7.418c.155-.103.346-.196.567-.267v1.698a2.305 2.305 0 01-.567-.267C8.07 8.34 8 8.114 8 8c0-.114.07-.34.433-.582zM11 12.849v-1.698c.22.071.412.164.567.267.364.243.433.468.433.582 0 .114-.07.34-.433.582a2.305 2.305 0 01-.567.267z"/>
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a1 1 0 10-2 0v.092a4.535 4.535 0 00-1.676.662C6.602 6.234 6 7.009 6 8c0 .99.602 1.765 1.324 2.246.48.32 1.054.545 1.676.662v1.941c-.391-.127-.68-.317-.843-.504a1 1 0 10-1.51 1.31c.562.649 1.413 1.076 2.353 1.253V15a1 1 0 102 0v-.092a4.535 4.535 0 001.676-.662C13.398 13.766 14 12.991 14 12c0-.99-.602-1.765-1.324-2.246A4.535 4.535 0 0011 9.092V7.151c.391.127.68.317.843.504a1 1 0 101.511-1.31c-.563-.649-1.413-1.076-2.354-1.253V5z" clipRule="evenodd"/>
          </svg>
          Overall Balances
        </button>
      </div>
      
      {/* Groups Section */}
      <div className="sidebar-section">
        <div className="section-title">
          <h2>Groups</h2>
          <button className="btn-add" onClick={onOpenGroupModal} title="Add Group">
            +
          </button>
        </div>
        
        {groups.length === 0 ? (
          <p className="empty-text">No groups yet</p>
        ) : (
          <div className="list">
            {groups.map(group => (
              <div 
                key={group.id} 
                className={`list-item ${selectedGroupId === group.id && currentView === 'groups' ? 'active' : ''}`}
                onClick={() => {
                  setSelectedGroupId(group.id);
                  handleViewChange('groups');
                }}
              >
                <div className="list-item-icon">
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3 3 0 013.75-2.906z"/>
                  </svg>
                </div>
                <div className="list-item-content">
                  <span className="list-item-name">{group.name}</span>
                  <span className="list-item-meta">{group.memberIds.length} members</span>
                </div>
                <div className="list-item-actions">
                  <button 
                    className="btn-edit"
                    onClick={(e) => {
                      e.stopPropagation();
                      onEditGroup(group);
                    }}
                    title="Edit group"
                  >
                    <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z"/>
                    </svg>
                  </button>
                  <button 
                    className="btn-delete"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm(`Delete group "${group.name}"?`)) {
                        deleteGroup(group.id);
                      }
                    }}
                    title="Delete group"
                  >
                    ×
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      
      {/* Users Section */}
      <div className="sidebar-section">
        <div className="section-title">
          <h2>Users</h2>
          <button className="btn-add" onClick={onOpenUserModal} title="Add User">
            +
          </button>
        </div>
        
        {users.length === 0 ? (
          <p className="empty-text">No users yet</p>
        ) : (
          <div className="list">
            {users.map(user => (
              <div key={user.id} className="list-item">
                <div className="user-avatar-small" style={{ background: user.color }}>
                  {getUserInitials(user.name)}
                </div>
                <div className="list-item-content">
                  <span className="list-item-name">{user.name}</span>
                </div>
                <button 
                  className="btn-delete"
                  onClick={() => {
                    if (confirm(`Delete user "${user.name}"?`)) {
                      deleteUser(user.id);
                    }
                  }}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
      
      {/* Export/Import Section */}
      <div className="sidebar-section">
        <div className="section-title">
          <h2>Data</h2>
        </div>
        <div className="data-buttons">
          <button className="btn-data" onClick={exportData} title="Export all data">
            <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd"/>
            </svg>
            Export Data
          </button>
          <button className="btn-data" onClick={handleImport} title="Import data from file">
            <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM6.293 6.707a1 1 0 010-1.414l3-3a1 1 0 011.414 0l3 3a1 1 0 01-1.414 1.414L11 5.414V13a1 1 0 11-2 0V5.414L7.707 6.707a1 1 0 01-1.414 0z" clipRule="evenodd"/>
            </svg>
            Import Data
          </button>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
