export type UserProfile = 'student' | 'professional' | 'retiree';

export interface FinancialData {
  income: number;
  expenses: {
    housing: number;
    food: number;
    transport: number;
    utilities: number;
    entertainment: number;
    other: number;
  };
  savings: number;
  debts: {
    creditCards: number;
    loans: number;
    mortgage: number;
  };
  goals: {
    name: string;
    targetAmount: number;
    deadline: string;
  }[];
}

export interface User {
  id: number;
  email: string;
  profile?: UserProfile;
  financial_data?: FinancialData;
}

export interface FinancialAnalysis {
  totalExpenses: number;
  savingsRate: number;
  debtToIncomeRatio: number;
  budgetStatus: 'Healthy' | 'Warning' | 'Critical';
}
