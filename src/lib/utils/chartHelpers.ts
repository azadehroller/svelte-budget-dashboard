import type { ChartData, Transaction } from '../types';
import { CATEGORIES } from '../types';

export function createExpensesByCategoryChart(transactions: Transaction[]): ChartData {
  const categoryTotals = new Map<string, number>();
  
  transactions
    .filter(t => t.type === 'expense')
    .forEach(t => {
      const current = categoryTotals.get(t.category) || 0;
      categoryTotals.set(t.category, current + t.amount);
    });
  
  const sortedCategories = Array.from(categoryTotals.entries())
    .sort(([,a], [,b]) => b - a)
    .slice(0, 6); // Top 6 categories
  
  return {
    labels: sortedCategories.map(([category]) => CATEGORIES[category as keyof typeof CATEGORIES]?.name || category),
    datasets: [{
      label: 'Amount Spent',
      data: sortedCategories.map(([, amount]) => amount),
      backgroundColor: sortedCategories.map(([category]) => 
        CATEGORIES[category as keyof typeof CATEGORIES]?.color || '#6b7280'
      ),
    }]
  };
}

export function createIncomeVsExpensesChart(transactions: Transaction[]): ChartData {
  const monthlyData = new Map<string, { income: number; expenses: number }>();
  
  transactions.forEach(t => {
    const date = new Date(t.date);
    const key = `${date.getFullYear()}-${date.getMonth().toString().padStart(2, '0')}`;
    
    if (!monthlyData.has(key)) {
      monthlyData.set(key, { income: 0, expenses: 0 });
    }
    
    const data = monthlyData.get(key)!;
    if (t.type === 'income') {
      data.income += t.amount;
    } else {
      data.expenses += t.amount;
    }
  });
  
  const sortedEntries = Array.from(monthlyData.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-6); // Last 6 months
  
  return {
    labels: sortedEntries.map(([key]) => {
      const [year, month] = key.split('-');
      return new Date(parseInt(year), parseInt(month)).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    }),
    datasets: [
      {
        label: 'Income',
        data: sortedEntries.map(([, data]) => data.income),
        backgroundColor: '#10b981',
        borderColor: '#10b981',
        borderWidth: 2,
      },
      {
        label: 'Expenses',
        data: sortedEntries.map(([, data]) => data.expenses),
        backgroundColor: '#ef4444',
        borderColor: '#ef4444',
        borderWidth: 2,
      }
    ]
  };
}

export function createBalanceTrendChart(transactions: Transaction[]): ChartData {
  const sortedTransactions = [...transactions].sort((a, b) => 
    new Date(a.date).getTime() - new Date(b.date).getTime()
  );
  
  let runningBalance = 0;
  const balanceData: { date: string; balance: number }[] = [];
  
  sortedTransactions.forEach(t => {
    runningBalance += t.type === 'income' ? t.amount : -t.amount;
    balanceData.push({
      date: new Date(t.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      balance: runningBalance
    });
  });
  
  return {
    labels: balanceData.map(d => d.date),
    datasets: [{
      label: 'Balance',
      data: balanceData.map(d => d.balance),
      backgroundColor: '#3b82f6',
      borderColor: '#3b82f6',
      borderWidth: 2,
    }]
  };
}