export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  createdAt: Date;
}

export interface Transaction {
  id: string;
  type: 'income' | 'expense';
  amount: number;
  description: string;
  category: string;
  date: Date;
  userId: string;
  budgetId?: string;
}

export interface Budget {
  id: string;
  name: string;
  category: string;
  totalAmount: number;
  spentAmount: number;
  period: 'weekly' | 'monthly' | 'yearly';
  startDate: Date;
  endDate: Date;
  userId: string;
  color: string;
}

export interface DashboardMetrics {
  totalBalance: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  savingsRate: number;
  budgetUtilization: number;
}

export interface ChartData {
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    backgroundColor?: string | string[];
    borderColor?: string;
    borderWidth?: number;
  }[];
}

export type Theme = 'light' | 'dark';

export type TransactionCategory = 
  | 'food'
  | 'transport'
  | 'entertainment'
  | 'shopping'
  | 'utilities'
  | 'healthcare'
  | 'education'
  | 'salary'
  | 'freelance'
  | 'investments'
  | 'other';

export interface CategoryInfo {
  name: string;
  icon: string;
  color: string;
}

export const CATEGORIES: Record<TransactionCategory, CategoryInfo> = {
  food: { name: 'Food & Dining', icon: '🍽️', color: '#f59e0b' },
  transport: { name: 'Transportation', icon: '🚗', color: '#3b82f6' },
  entertainment: { name: 'Entertainment', icon: '🎬', color: '#ec4899' },
  shopping: { name: 'Shopping', icon: '🛍️', color: '#8b5cf6' },
  utilities: { name: 'Utilities', icon: '💡', color: '#06b6d4' },
  healthcare: { name: 'Healthcare', icon: '🏥', color: '#ef4444' },
  education: { name: 'Education', icon: '📚', color: '#10b981' },
  salary: { name: 'Salary', icon: '💰', color: '#059669' },
  freelance: { name: 'Freelance', icon: '💼', color: '#0891b2' },
  investments: { name: 'Investments', icon: '📈', color: '#7c3aed' },
  other: { name: 'Other', icon: '📦', color: '#6b7280' },
};