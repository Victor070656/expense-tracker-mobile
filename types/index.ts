export interface Transaction {
  id: string;
  title: string;
  amount: number;
  type: 'income' | 'expense';
  category: Category;
  date: string; // ISO date string
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export enum Category {
  // Expense Categories
  FOOD = 'Food & Dining',
  TRANSPORT = 'Transportation',
  SHOPPING = 'Shopping',
  ENTERTAINMENT = 'Entertainment',
  BILLS = 'Bills & Utilities',
  HEALTHCARE = 'Healthcare',
  EDUCATION = 'Education',
  PERSONAL = 'Personal Care',
  GIFTS = 'Gifts & Donations',
  OTHER_EXPENSE = 'Other Expense',

  // Income Categories
  SALARY = 'Salary',
  FREELANCE = 'Freelance',
  INVESTMENT = 'Investment Returns',
  BUSINESS = 'Business Income',
  RENTAL = 'Rental Income',
  OTHER_INCOME = 'Other Income'
}

export interface TransactionSummary {
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  transactionCount: number;
}

export interface CategorySpending {
  category: Category;
  amount: number;
  percentage: number;
  transactionCount: number;
}

export interface MonthlyData {
  month: string; // Format: "2024-01"
  income: number;
  expenses: number;
  net: number;
}

export interface AppSettings {
  currency: 'NGN' | 'USD' | 'EUR' | 'GBP';
  darkMode: 'auto' | 'light' | 'dark';
  biometricEnabled: boolean;
  notificationsEnabled: boolean;
}

export interface DatabaseSchema {
  transactions: Transaction;
  settings: AppSettings;
}