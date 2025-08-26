import { writable, derived } from 'svelte/store';
import type { Budget } from '../types';
import { transactions } from './transactions';

// Sample budgets
const sampleBudgets: Budget[] = [
  {
    id: '1',
    name: 'Food & Dining',
    category: 'food',
    totalAmount: 500,
    spentAmount: 0,
    period: 'monthly',
    startDate: new Date(2024, 0, 1),
    endDate: new Date(2024, 0, 31),
    userId: '1',
    color: '#f59e0b'
  },
  {
    id: '2',
    name: 'Transportation',
    category: 'transport',
    totalAmount: 200,
    spentAmount: 0,
    period: 'monthly',
    startDate: new Date(2024, 0, 1),
    endDate: new Date(2024, 0, 31),
    userId: '1',
    color: '#3b82f6'
  },
  {
    id: '3',
    name: 'Entertainment',
    category: 'entertainment',
    totalAmount: 150,
    spentAmount: 0,
    period: 'monthly',
    startDate: new Date(2024, 0, 1),
    endDate: new Date(2024, 0, 31),
    userId: '1',
    color: '#ec4899'
  }
];

export const budgets = writable<Budget[]>(sampleBudgets);

// Calculate spent amounts based on transactions
export const budgetsWithSpentAmounts = derived(
  [budgets, transactions],
  ([$budgets, $transactions]) => {
    return $budgets.map(budget => {
      const spent = $transactions
        .filter(t => 
          t.type === 'expense' && 
          t.category === budget.category &&
          new Date(t.date) >= budget.startDate &&
          new Date(t.date) <= budget.endDate
        )
        .reduce((sum, t) => sum + t.amount, 0);
      
      return {
        ...budget,
        spentAmount: spent,
        remainingAmount: budget.totalAmount - spent,
        progressPercentage: (spent / budget.totalAmount) * 100,
        isOverBudget: spent > budget.totalAmount
      };
    });
  }
);

export const budgetStore = {
  subscribe: budgets.subscribe,
  add: (budget: Omit<Budget, 'id' | 'spentAmount'>) => {
    const newBudget: Budget = {
      ...budget,
      id: Date.now().toString(),
      spentAmount: 0,
    };
    budgets.update(items => [...items, newBudget]);
  },
  update: (id: string, updates: Partial<Budget>) => {
    budgets.update(items =>
      items.map(item => item.id === id ? { ...item, ...updates } : item)
    );
  },
  delete: (id: string) => {
    budgets.update(items => items.filter(item => item.id !== id));
  },
  clear: () => {
    budgets.set([]);
  }
};