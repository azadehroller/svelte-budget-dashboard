import { writable, derived } from 'svelte/store';
import type { Transaction, DashboardMetrics } from '../types';

// Sample data for demonstration
const sampleTransactions: Transaction[] = [
  {
    id: '1',
    type: 'income',
    amount: 3500,
    description: 'Salary',
    category: 'salary',
    date: new Date('2024-01-01'),
    userId: '1'
  },
  {
    id: '2',
    type: 'expense',
    amount: 1200,
    description: 'Rent',
    category: 'utilities',
    date: new Date('2024-01-02'),
    userId: '1'
  },
  {
    id: '3',
    type: 'expense',
    amount: 150,
    description: 'Groceries',
    category: 'food',
    date: new Date('2024-01-03'),
    userId: '1'
  },
  {
    id: '4',
    type: 'expense',
    amount: 80,
    description: 'Gas',
    category: 'transport',
    date: new Date('2024-01-04'),
    userId: '1'
  },
  {
    id: '5',
    type: 'income',
    amount: 500,
    description: 'Freelance work',
    category: 'freelance',
    date: new Date('2024-01-05'),
    userId: '1'
  },
  {
    id: '6',
    type: 'expense',
    amount: 45,
    description: 'Netflix subscription',
    category: 'entertainment',
    date: new Date('2024-01-06'),
    userId: '1'
  }
];

export const transactions = writable<Transaction[]>(sampleTransactions);

export const dashboardMetrics = derived(
  transactions,
  ($transactions): DashboardMetrics => {
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    
    const monthlyTransactions = $transactions.filter(t => {
      const transactionDate = new Date(t.date);
      return transactionDate.getMonth() === currentMonth && 
             transactionDate.getFullYear() === currentYear;
    });
    
    const monthlyIncome = monthlyTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const monthlyExpenses = monthlyTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const totalBalance = $transactions.reduce((sum, t) => 
      sum + (t.type === 'income' ? t.amount : -t.amount), 0);
    
    const savingsRate = monthlyIncome > 0 ? 
      ((monthlyIncome - monthlyExpenses) / monthlyIncome) * 100 : 0;
    
    return {
      totalBalance,
      monthlyIncome,
      monthlyExpenses,
      savingsRate,
      budgetUtilization: 0 // Will be calculated when budgets are implemented
    };
  }
);

export const transactionsByCategory = derived(
  transactions,
  ($transactions) => {
    const categoryTotals = new Map<string, number>();
    
    $transactions
      .filter(t => t.type === 'expense')
      .forEach(t => {
        const current = categoryTotals.get(t.category) || 0;
        categoryTotals.set(t.category, current + t.amount);
      });
    
    return Array.from(categoryTotals.entries())
      .map(([category, amount]) => ({ category, amount }))
      .sort((a, b) => b.amount - a.amount);
  }
);

// Actions
export const transactionStore = {
  subscribe: transactions.subscribe,
  add: (transaction: Omit<Transaction, 'id'>) => {
    const newTransaction: Transaction = {
      ...transaction,
      id: Date.now().toString(),
    };
    transactions.update(items => [...items, newTransaction]);
  },
  update: (id: string, updates: Partial<Transaction>) => {
    transactions.update(items =>
      items.map(item => item.id === id ? { ...item, ...updates } : item)
    );
  },
  delete: (id: string) => {
    transactions.update(items => items.filter(item => item.id !== id));
  },
  clear: () => {
    transactions.set([]);
  }
};