/**
 * localStorage persistence layer
 */

const STORAGE_KEYS = {
  USERS: 'splitwise_users',
  GROUPS: 'splitwise_groups',
  EXPENSES: 'splitwise_expenses',
  SETTLEMENTS: 'splitwise_settlements'
};

// Helper to safely parse JSON
const safeParse = (json, defaultValue = null) => {
  try {
    return json ? JSON.parse(json) : defaultValue;
  } catch {
    return defaultValue;
  }
};

// Users
export const loadUsers = () => {
  return safeParse(localStorage.getItem(STORAGE_KEYS.USERS), []);
};

export const saveUsers = (users) => {
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
};

// Groups
export const loadGroups = () => {
  return safeParse(localStorage.getItem(STORAGE_KEYS.GROUPS), []);
};

export const saveGroups = (groups) => {
  localStorage.setItem(STORAGE_KEYS.GROUPS, JSON.stringify(groups));
};

// Expenses
export const loadExpenses = () => {
  return safeParse(localStorage.getItem(STORAGE_KEYS.EXPENSES), []);
};

export const saveExpenses = (expenses) => {
  localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(expenses));
};

// Settlements
export const loadSettlements = () => {
  return safeParse(localStorage.getItem(STORAGE_KEYS.SETTLEMENTS), []);
};

export const saveSettlements = (settlements) => {
  localStorage.setItem(STORAGE_KEYS.SETTLEMENTS, JSON.stringify(settlements));
};

// Clear all data
export const clearAllData = () => {
  Object.values(STORAGE_KEYS).forEach(key => {
    localStorage.removeItem(key);
  });
};
