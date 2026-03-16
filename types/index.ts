export interface Organization {
  id: string;
  name: string;
  startDate: string; // Using string to handle serialization
  endDate: string | null; // null means still working there, using string for serialization
}

export interface Transaction {
  id: string;
  organizationId: string;
  date: string; // Using string to handle serialization
  amount: number;
  type: 'salary' | 'advance' | 'other';
}

export interface MonthlyEarnings {
  year: number;
  month: number;
  total: number;
  transactions: Transaction[];
}

export interface OrganizationEarnings {
  organizationId: string;
  organizationName: string;
  total: number;
  transactions: Transaction[];
}