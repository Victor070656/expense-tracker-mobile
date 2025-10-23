import { Transaction, Category, AppSettings } from '@/types';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Web-compatible mock database using AsyncStorage
class WebDatabase {
  private storageKey = 'expense_tracker_db';
  private initialized = false;

  private async ensureInitialized() {
    if (!this.initialized) {
      await this.initDatabase();
      this.initialized = true;
    }
  }

  private async initDatabase() {
    try {
      const stored = await AsyncStorage.getItem(this.storageKey);
      if (!stored) {
        // Initialize with empty database structure
        const db = {
          transactions: [],
          settings: {
            currency: 'NGN',
            darkMode: 'auto',
            biometricEnabled: 'false',
            notificationsEnabled: 'true'
          }
        };
        await AsyncStorage.setItem(this.storageKey, JSON.stringify(db));
      }
    } catch (error) {
      console.error('Failed to initialize web database:', error);
      throw error;
    }
  }

  private async getDb() {
    try {
      const stored = await AsyncStorage.getItem(this.storageKey);
      return stored ? JSON.parse(stored) : { transactions: [], settings: {} };
    } catch (error) {
      console.error('Failed to get database:', error);
      return { transactions: [], settings: {} };
    }
  }

  private async saveDb(db: any) {
    try {
      await AsyncStorage.setItem(this.storageKey, JSON.stringify(db));
    } catch (error) {
      console.error('Failed to save database:', error);
      throw error;
    }
  }

  // Transaction operations
  async createTransaction(transaction: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>): Promise<Transaction> {
    await this.ensureInitialized();
    const db = await this.getDb();
    const id = Date.now().toString() + Math.random().toString(36).substring(2, 11);
    const now = new Date().toISOString();

    const newTransaction: Transaction = {
      ...transaction,
      id,
      createdAt: now,
      updatedAt: now
    };

    db.transactions.push(newTransaction);
    await this.saveDb(db);

    return newTransaction;
  }

  async getTransactions(limit?: number, offset?: number): Promise<Transaction[]> {
    await this.ensureInitialized();
    const db = await this.getDb();
    let transactions = [...db.transactions].sort((a: Transaction, b: Transaction) => 
      new Date(b.date).getTime() - new Date(a.date).getTime() ||
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    if (offset) {
      transactions = transactions.slice(offset);
    }
    if (limit) {
      transactions = transactions.slice(0, limit);
    }

    return transactions;
  }

  async getTransactionById(id: string): Promise<Transaction | null> {
    await this.ensureInitialized();
    const db = await this.getDb();
    const transaction = db.transactions.find((t: Transaction) => t.id === id);
    return transaction || null;
  }

  async updateTransaction(id: string, updates: Partial<Omit<Transaction, 'id' | 'createdAt'>>): Promise<Transaction> {
    await this.ensureInitialized();
    const db = await this.getDb();
    const transactionIndex = db.transactions.findIndex((t: Transaction) => t.id === id);
    
    if (transactionIndex === -1) {
      throw new Error('Transaction not found');
    }

    const updatedAt = new Date().toISOString();
    const updatedTransaction = {
      ...db.transactions[transactionIndex],
      ...updates,
      updatedAt
    };

    db.transactions[transactionIndex] = updatedTransaction;
    await this.saveDb(db);

    return updatedTransaction;
  }

  async deleteTransaction(id: string): Promise<void> {
    await this.ensureInitialized();
    const db = await this.getDb();
    const initialLength = db.transactions.length;
    db.transactions = db.transactions.filter((t: Transaction) => t.id !== id);
    
    if (db.transactions.length === initialLength) {
      throw new Error('Transaction not found');
    }
    
    await this.saveDb(db);
  }

  async getTransactionsByDateRange(startDate: string, endDate: string): Promise<Transaction[]> {
    await this.ensureInitialized();
    const db = await this.getDb();
    return db.transactions.filter((t: Transaction) => {
      const transactionDate = new Date(t.date);
      return transactionDate >= new Date(startDate) && transactionDate <= new Date(endDate);
    }).sort((a: Transaction, b: Transaction) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    );
  }

  async getTransactionsByCategory(category: Category): Promise<Transaction[]> {
    await this.ensureInitialized();
    const db = await this.getDb();
    return db.transactions
      .filter((t: Transaction) => t.category === category)
      .sort((a: Transaction, b: Transaction) => 
        new Date(b.date).getTime() - new Date(a.date).getTime()
      );
  }

  // Settings operations
  async getSetting(key: keyof AppSettings): Promise<string | null> {
    await this.ensureInitialized();
    const db = await this.getDb();
    return db.settings[key] || null;
  }

  async setSetting(key: keyof AppSettings, value: string): Promise<void> {
    await this.ensureInitialized();
    const db = await this.getDb();
    db.settings[key] = value;
    await this.saveDb(db);
  }

  async getAllSettings(): Promise<Partial<AppSettings>> {
    await this.ensureInitialized();
    const db = await this.getDb();
    return { ...db.settings };
  }
}

// Create singleton instance
const webDb = new WebDatabase();

// Export functions that match the expected API
export const initDatabase = async (): Promise<any> => {
  await (webDb as any).ensureInitialized();
  return webDb;
};

export const getDatabase = (): any => {
  return webDb;
};

// Transaction operations
export const createTransaction = (transaction: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>): Promise<Transaction> => {
  return webDb.createTransaction(transaction);
};

export const getTransactions = (limit?: number, offset?: number): Promise<Transaction[]> => {
  return webDb.getTransactions(limit, offset);
};

export const getTransactionById = (id: string): Promise<Transaction | null> => {
  return webDb.getTransactionById(id);
};

export const updateTransaction = (id: string, updates: Partial<Omit<Transaction, 'id' | 'createdAt'>>): Promise<Transaction> => {
  return webDb.updateTransaction(id, updates);
};

export const deleteTransaction = (id: string): Promise<void> => {
  return webDb.deleteTransaction(id);
};

export const getTransactionsByDateRange = (startDate: string, endDate: string): Promise<Transaction[]> => {
  return webDb.getTransactionsByDateRange(startDate, endDate);
};

export const getTransactionsByCategory = (category: Category): Promise<Transaction[]> => {
  return webDb.getTransactionsByCategory(category);
};

// Settings operations
export const getSetting = (key: keyof AppSettings): Promise<string | null> => {
  return webDb.getSetting(key);
};

export const setSetting = (key: keyof AppSettings, value: string): Promise<void> => {
  return webDb.setSetting(key, value);
};

export const getAllSettings = (): Promise<Partial<AppSettings>> => {
  return webDb.getAllSettings();
};