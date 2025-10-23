import { useState, useEffect, useCallback } from 'react';
import {
  Transaction,
  TransactionSummary,
  CategorySpending,
  Category
} from '@/types';
import {
  getTransactions,
  getTransactionsByDateRange,
  getTransactionsByCategory,
  createTransaction,
  updateTransaction,
  deleteTransaction
} from '@/services/database';

export const useTransactions = (dateRange?: { start: string; end: string }) => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTransactions = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      let data: Transaction[];
      if (dateRange) {
        data = await getTransactionsByDateRange(dateRange.start, dateRange.end);
      } else {
        data = await getTransactions(50); // Limit to 50 most recent for initial load
      }

      setTransactions(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch transactions');
    } finally {
      setIsLoading(false);
    }
  }, [dateRange]);

  const addTransaction = useCallback(async (transactionData: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      const newTransaction = await createTransaction(transactionData);
      setTransactions(prev => [newTransaction, ...prev]);
      return newTransaction;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add transaction');
      throw err;
    }
  }, []);

  const editTransaction = useCallback(async (id: string, updates: Partial<Omit<Transaction, 'id' | 'createdAt'>>) => {
    try {
      const updatedTransaction = await updateTransaction(id, updates);
      setTransactions(prev =>
        prev.map(tx => tx.id === id ? updatedTransaction : tx)
      );
      return updatedTransaction;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update transaction');
      throw err;
    }
  }, []);

  const removeTransaction = useCallback(async (id: string) => {
    try {
      await deleteTransaction(id);
      setTransactions(prev => prev.filter(tx => tx.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete transaction');
      throw err;
    }
  }, []);

  const refreshTransactions = useCallback(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  return {
    transactions,
    isLoading,
    error,
    addTransaction,
    editTransaction,
    removeTransaction,
    refreshTransactions
  };
};

export const useTransactionSummary = (dateRange?: { start: string; end: string }) => {
  const [summary, setSummary] = useState<TransactionSummary>({
    totalIncome: 0,
    totalExpenses: 0,
    balance: 0,
    transactionCount: 0
  });
  const [isLoading, setIsLoading] = useState(true);

  const calculateSummary = useCallback((transactions: Transaction[]): TransactionSummary => {
    const income = transactions
      .filter(tx => tx.type === 'income')
      .reduce((sum, tx) => sum + tx.amount, 0);

    const expenses = transactions
      .filter(tx => tx.type === 'expense')
      .reduce((sum, tx) => sum + tx.amount, 0);

    return {
      totalIncome: income,
      totalExpenses: expenses,
      balance: income - expenses,
      transactionCount: transactions.length
    };
  }, []);

  const updateSummary = useCallback(async () => {
    try {
      setIsLoading(true);
      let data: Transaction[];
      if (dateRange) {
        data = await getTransactionsByDateRange(dateRange.start, dateRange.end);
      } else {
        data = await getTransactions(50); // Limit to 50 most recent for initial load
      }

      const calculatedSummary = calculateSummary(data);
      setSummary(calculatedSummary);
    } catch (err) {
      console.error('Failed to fetch summary data:', err);
    } finally {
      setIsLoading(false);
    }
  }, [dateRange, calculateSummary]);

  useEffect(() => {
    updateSummary();
  }, [updateSummary]);

  return { summary, calculateSummary, updateSummary, isLoading };
};

export const useCategorySpending = (dateRange?: { start: string; end: string }) => {
  const [categorySpending, setCategorySpending] = useState<CategorySpending[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const calculateCategorySpending = useCallback((transactions: Transaction[]): CategorySpending[] => {
    const expensesByCategory = transactions
      .filter(tx => tx.type === 'expense')
      .reduce((acc, tx) => {
        if (!acc[tx.category]) {
          acc[tx.category] = { amount: 0, count: 0 };
        }
        acc[tx.category].amount += tx.amount;
        acc[tx.category].count += 1;
        return acc;
      }, {} as Record<Category, { amount: number; count: number }>);

    const totalExpenses = Object.values(expensesByCategory)
      .reduce((sum, cat) => sum + cat.amount, 0);

    return Object.entries(expensesByCategory)
      .map(([category, data]) => ({
        category: category as Category,
        amount: data.amount,
        percentage: totalExpenses > 0 ? (data.amount / totalExpenses) * 100 : 0,
        transactionCount: data.count
      }))
      .sort((a, b) => b.amount - a.amount);
  }, []);

  const updateCategorySpending = useCallback(async () => {
    try {
      setIsLoading(true);
      let data: Transaction[];
      if (dateRange) {
        data = await getTransactionsByDateRange(dateRange.start, dateRange.end);
      } else {
        data = await getTransactions(50); // Limit to 50 most recent for initial load
      }

      const calculatedSpending = calculateCategorySpending(data);
      setCategorySpending(calculatedSpending);
    } catch (err) {
      console.error('Failed to fetch category spending data:', err);
    } finally {
      setIsLoading(false);
    }
  }, [dateRange, calculateCategorySpending]);

  useEffect(() => {
    updateCategorySpending();
  }, [updateCategorySpending]);

  return { categorySpending, calculateCategorySpending, updateCategorySpending, isLoading };
};