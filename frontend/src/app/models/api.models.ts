export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}

export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  userId: number;
  fullName: string;
  email: string;
  roles: string[];
}

export interface Account {
  id: number;
  accountName: string;
  accountNumber: string;
  accountType: 'SAVINGS' | 'CURRENT';
  status: 'ACTIVE' | 'FROZEN' | 'CLOSED';
  balance: number;
  dailyTransferLimit: number;
}

export interface Transaction {
  id: number;
  reference: string;
  transactionType: 'DEPOSIT' | 'WITHDRAWAL' | 'TRANSFER';
  status: 'SUCCESS' | 'FAILED' | 'PENDING';
  amount: number;
  currency: string;
  sourceAccountNumber?: string;
  destinationAccountNumber?: string;
  description?: string;
  createdAt: string;
}

export interface UserProfile {
  id: number;
  username: string;
  fullName: string;
  dateOfBirth?: string;
  gender?: 'MALE' | 'FEMALE' | 'OTHER';
  email: string;
  phone?: string;
  enabled: boolean;
  locked: boolean;
  roles: string[];
}

export interface DashboardSummary {
  totalBalance: number;
  totalAccounts: number;
  activeAccounts: number;
  monthlySpending: number;
  accounts: Account[];
  recentTransactions: Transaction[];
}
