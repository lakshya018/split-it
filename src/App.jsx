import { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Sidebar from './components/Sidebar';
import BalanceSummary from './components/BalanceSummary';
import ExpenseList from './components/ExpenseList';
import OverallBalances from './components/OverallBalances';
import UserModal from './components/UserModal';
import GroupModal from './components/GroupModal';
import ExpenseModal from './components/ExpenseModal';
import SettlementModal from './components/SettlementModal';
import './App.css';

function AppContent() {
  const { selectedGroup } = useApp();
  
  const [currentView, setCurrentView] = useState('groups'); // 'groups' or 'overall'
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState(null);
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [isSettlementModalOpen, setIsSettlementModalOpen] = useState(false);
  
  return (
    <div className="app">
      <Sidebar 
        onOpenUserModal={() => setIsUserModalOpen(true)}
        onOpenGroupModal={() => {
          setEditingGroup(null);
          setIsGroupModalOpen(true);
        }}
        onEditGroup={(group) => {
          setEditingGroup(group);
          setIsGroupModalOpen(true);
        }}
        currentView={currentView}
        onViewChange={setCurrentView}
      />
      
      <main className="main-content">
        {currentView === 'overall' ? (
          <>
            <div className="main-header">
              <h1>Overall Balances</h1>
            </div>
            <OverallBalances />
          </>
        ) : selectedGroup ? (
          <>
            <div className="main-header">
              <h1>{selectedGroup.name}</h1>
              <button 
                className="btn btn-primary"
                onClick={() => {
                  setEditingExpense(null);
                  setIsExpenseModalOpen(true);
                }}
              >
                Add Expense
              </button>
            </div>
            
            <BalanceSummary 
              onOpenSettlementModal={() => setIsSettlementModalOpen(true)}
            />
            
            <ExpenseList 
              onEditExpense={(expense) => {
                setEditingExpense(expense);
                setIsExpenseModalOpen(true);
              }}
            />
          </>
        ) : (
          <div className="empty-main">
            <h2>Welcome to Splitwise</h2>
            <p>Create a group to get started</p>
          </div>
        )}
      </main>
      
      <UserModal 
        isOpen={isUserModalOpen}
        onClose={() => setIsUserModalOpen(false)}
      />
      
      <GroupModal 
        isOpen={isGroupModalOpen}
        onClose={() => {
          setIsGroupModalOpen(false);
          setEditingGroup(null);
        }}
        editGroup={editingGroup}
      />
      
      <ExpenseModal 
        isOpen={isExpenseModalOpen}
        onClose={() => {
          setIsExpenseModalOpen(false);
          setEditingExpense(null);
        }}
        editExpense={editingExpense}
      />
      
      <SettlementModal 
        isOpen={isSettlementModalOpen}
        onClose={() => setIsSettlementModalOpen(false)}
      />
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
