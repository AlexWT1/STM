import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { MonthlyEarnings, Organization, OrganizationEarnings, Transaction } from '../types';

interface SalaryState {
  organizations: Organization[];
  transactions: Transaction[];
  addOrganization: (org: Omit<Organization, 'id'>) => void;
  updateOrganization: (id: string, org: Partial<Organization>) => void;
  deleteOrganization: (id: string) => void;
  addTransaction: (transaction: Omit<Transaction, 'id'>) => void;
  updateTransaction: (id: string, transaction: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;
  getTransactionsByOrganization: (organizationId: string) => Transaction[];
  getMonthlyEarnings: () => MonthlyEarnings[];
  getOrganizationEarnings: () => OrganizationEarnings[];
  getTotalEarnings: () => number;
}

export const useSalaryStore = create<SalaryState>()(
  persist(
    (set, get) => ({
      organizations: [],
      transactions: [],
      
      addOrganization: (org) => set((state) => ({
        organizations: [
          ...state.organizations,
          { ...org, id: Date.now().toString() }
        ]
      })),
      
      updateOrganization: (id, org) => set((state) => ({
        organizations: state.organizations.map(o => 
          o.id === id ? { ...o, ...org } : o
        )
      })),
      
      deleteOrganization: (id) => set((state) => ({
        organizations: state.organizations.filter(o => o.id !== id),
        transactions: state.transactions.filter(t => t.organizationId !== id)
      })),
      
      addTransaction: (transaction) => set((state) => ({
        transactions: [
          ...state.transactions,
          { ...transaction, id: Date.now().toString() }
        ]
      })),
      
      updateTransaction: (id, transaction) => set((state) => ({
        transactions: state.transactions.map(t => 
          t.id === id ? { ...t, ...transaction } : t
        )
      })),
      
      deleteTransaction: (id) => set((state) => ({
        transactions: state.transactions.filter(t => t.id !== id)
      })),
      
      getTransactionsByOrganization: (organizationId) => {
        const { transactions } = get();
        return transactions
          .filter(t => t.organizationId === organizationId)
          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      },
      
      getMonthlyEarnings: () => {
        const { transactions } = get();
        
        // Group transactions by year-month
        const monthlyMap: Record<string, Transaction[]> = {};
        
        transactions.forEach(transaction => {
          // Parse date manually to avoid timezone issues
          const dateStr = transaction.date.split('T')[0];
          const [year, month] = dateStr.split('-').map(Number);
          
          // Зарплата за месяц приходит в следующем месяце, поэтому для salary вычитаем 1 месяц
          // Аванс (advance) выдаётся в том же месяце
          let paymentMonth = month - 1;
          let paymentYear = year;
          
          if (transaction.type === 'salary') {
            paymentMonth = month - 2; // -1 за логику выше, ещё -1 чтобы сместить на предыдущий месяц
            if (paymentMonth < 0) {
              paymentMonth = 11;
              paymentYear = year - 1;
            }
          }
          
          const key = `${paymentYear}-${paymentMonth}`;
          
          if (!monthlyMap[key]) {
            monthlyMap[key] = [];
          }
          monthlyMap[key].push(transaction);
        });
        
        // Calculate totals for each month
        const monthlyEarnings: MonthlyEarnings[] = Object.entries(monthlyMap)
          .map(([key, trans]) => {
            const [year, month] = key.split('-').map(Number);
            const total = trans.reduce((sum, t) => sum + t.amount, 0);
            
            return {
              year,
              month,
              total,
              transactions: trans
            };
          })
          .sort((a, b) => {
            if (a.year !== b.year) return b.year - a.year;
            return b.month - a.month;
          });
        
        return monthlyEarnings;
      },
      
      getOrganizationEarnings: () => {
        const { organizations, transactions } = get();
        
        const earningsMap: Record<string, Transaction[]> = {};
        
        transactions.forEach(transaction => {
          if (!earningsMap[transaction.organizationId]) {
            earningsMap[transaction.organizationId] = [];
          }
          earningsMap[transaction.organizationId].push(transaction);
        });
        
        const organizationEarnings: OrganizationEarnings[] = organizations
          .map(org => {
            const orgTransactions = earningsMap[org.id] || [];
            const total = orgTransactions.reduce((sum, t) => sum + t.amount, 0);
            
            return {
              organizationId: org.id,
              organizationName: org.name,
              total,
              transactions: orgTransactions
            };
          })
          .filter(earning => earning.total > 0) // Only include organizations with earnings
          .sort((a, b) => b.total - a.total);
        
        return organizationEarnings;
      },
      
      getTotalEarnings: () => {
        const { transactions } = get();
        return transactions.reduce((sum, t) => sum + t.amount, 0);
      }
    }),
 {
 name: 'salary-tracker-storage',
 storage: createJSONStorage(() => AsyncStorage),
 version:1,
 migrate: (persistedState: any) => {
 // Поддержка старого и нового формата данных при загрузке/импорте
 if (!persistedState) {
 return {
 organizations: [],
 transactions: [],
 };
 }

 return {
 organizations: persistedState.organizations ?? [],
 transactions: persistedState.transactions ?? [],
 };
 },
 }
  )
);