/**
 * AppContext - Centralized state management
 */

import { createContext, useContext, useState, useEffect } from 'react';
import { loadUsers, saveUsers, loadGroups, saveGroups, loadExpenses, saveExpenses, loadSettlements, saveSettlements } from '../utils/storage';
import { getRandomColor } from '../utils/colors';

const AppContext = createContext();

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};

export const AppProvider = ({ children }) => {
  const [users, setUsers] = useState([]);
  const [groups, setGroups] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [settlements, setSettlements] = useState([]);
  const [selectedGroupId, setSelectedGroupId] = useState(null);
  
  // Load data on mount
  useEffect(() => {
    const loadedUsers = loadUsers();
    const loadedGroups = loadGroups();
    const loadedExpenses = loadExpenses();
    const loadedSettlements = loadSettlements();
    
    setUsers(loadedUsers);
    setGroups(loadedGroups);
    setExpenses(loadedExpenses);
    setSettlements(loadedSettlements);
    
    // Select first group if available
    if (loadedGroups.length > 0) {
      setSelectedGroupId(loadedGroups[0].id);
    }
  }, []);
  
  // Auto-save on changes
  useEffect(() => {
    if (users.length > 0 || groups.length > 0 || expenses.length > 0) {
      saveUsers(users);
    }
  }, [users]);
  
  useEffect(() => {
    if (users.length > 0 || groups.length > 0 || expenses.length > 0) {
      saveGroups(groups);
    }
  }, [groups]);
  
  useEffect(() => {
    if (users.length > 0 || groups.length > 0 || expenses.length > 0) {
      saveExpenses(expenses);
    }
  }, [expenses]);
  
  useEffect(() => {
    if (settlements.length > 0) {
      saveSettlements(settlements);
    }
  }, [settlements]);
  
  // User operations
  const addUser = (name) => {
    const newUser = {
      id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name: name.trim(),
      color: getRandomColor()
    };
    setUsers([...users, newUser]);
    return newUser;
  };
  
  const updateUser = (id, updates) => {
    setUsers(users.map(user => user.id === id ? { ...user, ...updates } : user));
  };
  
  const deleteUser = (id) => {
    // Remove user from groups
    setGroups(groups.map(group => ({
      ...group,
      memberIds: group.memberIds.filter(memberId => memberId !== id)
    })));
    
    // Remove user's expenses
    setExpenses(expenses.filter(expense => 
      !expense.paidBy.some(p => p.userId === id) &&
      !expense.splits.some(s => s.userId === id)
    ));
    
    // Remove user's settlements
    setSettlements(settlements.filter(s => s.from !== id && s.to !== id));
    
    // Remove user
    setUsers(users.filter(user => user.id !== id));
  };
  
  // Group operations
  const addGroup = (name, memberIds = []) => {
    const newGroup = {
      id: `group_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name: name.trim(),
      memberIds
    };
    setGroups([...groups, newGroup]);
    setSelectedGroupId(newGroup.id);
    return newGroup;
  };
  
  const updateGroup = (id, updates) => {
    setGroups(groups.map(group => group.id === id ? { ...group, ...updates } : group));
  };
  
  const deleteGroup = (id) => {
    // Remove group's expenses
    setExpenses(expenses.filter(expense => expense.groupId !== id));
    
    // Remove group's settlements
    setSettlements(settlements.filter(s => s.groupId !== id));
    
    // Remove group
    const remainingGroups = groups.filter(group => group.id !== id);
    setGroups(remainingGroups);
    
    // Select another group
    if (selectedGroupId === id) {
      setSelectedGroupId(remainingGroups.length > 0 ? remainingGroups[0].id : null);
    }
  };
  
  // Expense operations
  const addExpense = (expense) => {
    const newExpense = {
      ...expense,
      id: `expense_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      date: new Date().toISOString()
    };
    setExpenses([...expenses, newExpense]);
    return newExpense;
  };
  
  const updateExpense = (id, updates) => {
    setExpenses(expenses.map(expense => expense.id === id ? { ...expense, ...updates } : expense));
  };
  
  const deleteExpense = (id) => {
    setExpenses(expenses.filter(expense => expense.id !== id));
  };
  
  // Settlement operations
  const addSettlement = (settlement) => {
    const newSettlement = {
      ...settlement,
      id: `settlement_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      date: new Date().toISOString()
    };
    setSettlements([...settlements, newSettlement]);
    return newSettlement;
  };
  
  // Export/Import operations
  const exportData = () => {
    const data = {
      users,
      groups,
      expenses,
      settlements,
      exportedAt: new Date().toISOString(),
      version: '1.0'
    };
    
    const dataStr = JSON.stringify(data, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `splitwise-backup-${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };
  
  const importData = (data) => {
    try {
      if (!data.users || !data.groups || !data.expenses || !data.settlements) {
        throw new Error('Invalid data format');
      }
      
      setUsers(data.users);
      setGroups(data.groups);
      setExpenses(data.expenses);
      setSettlements(data.settlements);
      
      // Select first group if available
      if (data.groups.length > 0) {
        setSelectedGroupId(data.groups[0].id);
      } else {
        setSelectedGroupId(null);
      }
      
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };
  
  // Get data for selected group
  const selectedGroup = groups.find(g => g.id === selectedGroupId);
  const groupExpenses = expenses.filter(e => e.groupId === selectedGroupId);
  const groupSettlements = settlements.filter(s => s.groupId === selectedGroupId);
  
  const value = {
    // State
    users,
    groups,
    expenses,
    settlements,
    selectedGroupId,
    selectedGroup,
    groupExpenses,
    groupSettlements,
    
    // Actions
    setSelectedGroupId,
    addUser,
    updateUser,
    deleteUser,
    addGroup,
    updateGroup,
    deleteGroup,
    addExpense,
    updateExpense,
    deleteExpense,
    addSettlement,
    exportData,
    importData
  };
  
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};
