/**
 * Core expense calculation and balance logic
 * Handles all split types with real-time validation
 */

// Round to 2 decimal places to avoid floating point issues
export const round = (num) => Math.round(num * 100) / 100;

/**
 * Calculate split amounts based on split type
 */
export const calculateSplitAmounts = (amount, splitType, splits, memberIds) => {
  const total = round(amount);
  
  switch (splitType) {
    case 'equal': {
      const perPerson = round(total / memberIds.length);
      const remainder = round(total - (perPerson * memberIds.length));
      
      return memberIds.map((id, index) => ({
        userId: id,
        amount: index === 0 ? round(perPerson + remainder) : perPerson
      }));
    }
    
    case 'unequal': {
      // Use custom amounts from splits
      return splits.map(split => ({
        userId: split.userId,
        amount: round(split.value)
      }));
    }
    
    case 'percentage': {
      return splits.map(split => ({
        userId: split.userId,
        amount: round((total * split.value) / 100)
      }));
    }
    
    case 'shares': {
      const totalShares = splits.reduce((sum, split) => sum + split.value, 0);
      return splits.map(split => ({
        userId: split.userId,
        amount: round((total * split.value) / totalShares)
      }));
    }
    
    default:
      return [];
  }
};

/**
 * Validate expense data
 */
export const validateExpense = (expense, splitType, splits, memberIds) => {
  const errors = {};
  const amount = parseFloat(expense.amount) || 0;
  
  // Amount validation
  if (amount <= 0) {
    errors.amount = 'Amount must be greater than 0';
  }
  
  // Description validation
  if (!expense.description?.trim()) {
    errors.description = 'Description is required';
  }
  
  // Paid by validation
  if (!expense.paidBy || expense.paidBy.length === 0) {
    errors.paidBy = 'At least one payer is required';
  } else {
    const totalPaid = expense.paidBy.reduce((sum, p) => sum + (parseFloat(p.amount) || 0), 0);
    const diff = Math.abs(round(totalPaid) - round(amount));
    
    if (diff > 0.01) {
      errors.paidBy = `Paid amounts must equal ₹${round(amount)}. Currently: ₹${round(totalPaid)}`;
    }
    
    // Check for negative or zero paid amounts
    const invalidPayers = expense.paidBy.filter(p => (parseFloat(p.amount) || 0) <= 0);
    if (invalidPayers.length > 0) {
      errors.paidBy = 'All payers must contribute a positive amount';
    }
  }
  
  // Split validation
  if (!memberIds || memberIds.length === 0) {
    errors.splits = 'At least one participant is required';
  } else {
    switch (splitType) {
      case 'unequal': {
        const totalSplit = splits.reduce((sum, s) => sum + (parseFloat(s.value) || 0), 0);
        const diff = Math.abs(round(totalSplit) - round(amount));
        
        if (diff > 0.01) {
          errors.splits = `Split amounts must equal ₹${round(amount)}. Currently: ₹${round(totalSplit)}`;
        }
        
        const invalidSplits = splits.filter(s => (parseFloat(s.value) || 0) < 0);
        if (invalidSplits.length > 0) {
          errors.splits = 'Split amounts cannot be negative';
        }
        break;
      }
      
      case 'percentage': {
        const totalPercentage = splits.reduce((sum, s) => sum + (parseFloat(s.value) || 0), 0);
        const diff = Math.abs(round(totalPercentage) - 100);
        
        if (diff > 0.01) {
          errors.splits = `Percentages must equal 100%. Currently: ${round(totalPercentage)}%`;
        }
        
        const invalidSplits = splits.filter(s => (parseFloat(s.value) || 0) < 0);
        if (invalidSplits.length > 0) {
          errors.splits = 'Percentages cannot be negative';
        }
        break;
      }
      
      case 'shares': {
        const invalidSplits = splits.filter(s => (parseFloat(s.value) || 0) <= 0);
        if (invalidSplits.length > 0) {
          errors.splits = 'All shares must be positive numbers';
        }
        break;
      }
    }
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

/**
 * Calculate balances for a group
 * Returns map of userId -> balance (positive = gets money, negative = owes money)
 */
export const calculateBalances = (expenses, settlements, memberIds) => {
  const balances = {};
  
  // Initialize all members with 0 balance
  memberIds.forEach(id => {
    balances[id] = 0;
  });
  
  // Process expenses
  expenses.forEach(expense => {
    // Calculate what each person owes
    const splitAmounts = calculateSplitAmounts(
      expense.amount,
      expense.splitType,
      expense.splits,
      expense.splits.map(s => s.userId)
    );
    
    // Deduct what each person owes
    splitAmounts.forEach(split => {
      if (balances[split.userId] !== undefined) {
        balances[split.userId] = round(balances[split.userId] - split.amount);
      }
    });
    
    // Add what each person paid
    expense.paidBy.forEach(payer => {
      if (balances[payer.userId] !== undefined) {
        balances[payer.userId] = round(balances[payer.userId] + payer.amount);
      }
    });
  });
  
  // Process settlements
  if (settlements) {
    settlements.forEach(settlement => {
      if (balances[settlement.from] !== undefined) {
        balances[settlement.from] = round(balances[settlement.from] - settlement.amount);
      }
      if (balances[settlement.to] !== undefined) {
        balances[settlement.to] = round(balances[settlement.to] + settlement.amount);
      }
    });
  }
  
  return balances;
};

/**
 * Simplify debts - minimize number of transactions
 * Uses greedy algorithm similar to Splitwise
 */
export const simplifyBalances = (balances) => {
  const transactions = [];
  
  // Separate creditors (positive balance) and debtors (negative balance)
  const creditors = Object.entries(balances)
    .filter(([_, balance]) => balance > 0.01)
    .map(([userId, balance]) => ({ userId, amount: balance }))
    .sort((a, b) => b.amount - a.amount);
  
  const debtors = Object.entries(balances)
    .filter(([_, balance]) => balance < -0.01)
    .map(([userId, balance]) => ({ userId, amount: -balance }))
    .sort((a, b) => b.amount - a.amount);
  
  let i = 0, j = 0;
  
  while (i < creditors.length && j < debtors.length) {
    const creditor = creditors[i];
    const debtor = debtors[j];
    
    const amount = Math.min(creditor.amount, debtor.amount);
    
    if (amount > 0.01) {
      transactions.push({
        from: debtor.userId,
        to: creditor.userId,
        amount: round(amount)
      });
    }
    
    creditor.amount = round(creditor.amount - amount);
    debtor.amount = round(debtor.amount - amount);
    
    if (creditor.amount < 0.01) i++;
    if (debtor.amount < 0.01) j++;
  }
  
  return transactions;
};

/**
 * Get summary stats for validation UI
 */
export const getSplitSummary = (amount, splitType, splits) => {
  const total = parseFloat(amount) || 0;
  
  switch (splitType) {
    case 'unequal': {
      const splitTotal = splits.reduce((sum, s) => sum + (parseFloat(s.value) || 0), 0);
      return {
        total: round(total),
        current: round(splitTotal),
        remaining: round(total - splitTotal),
        isValid: Math.abs(round(total - splitTotal)) < 0.01
      };
    }
    
    case 'percentage': {
      const percentageTotal = splits.reduce((sum, s) => sum + (parseFloat(s.value) || 0), 0);
      return {
        total: 100,
        current: round(percentageTotal),
        remaining: round(100 - percentageTotal),
        isValid: Math.abs(round(percentageTotal - 100)) < 0.01
      };
    }
    
    default:
      return { isValid: true };
  }
};

export const getPaidSummary = (amount, paidBy) => {
  const total = parseFloat(amount) || 0;
  const paidTotal = paidBy.reduce((sum, p) => sum + (parseFloat(p.amount) || 0), 0);
  
  return {
    total: round(total),
    current: round(paidTotal),
    remaining: round(total - paidTotal),
    isValid: Math.abs(round(total - paidTotal)) < 0.01
  };
};
