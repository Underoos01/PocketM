export type WalletType = 'bank' | 'campus_card' | 'cash' | 'savings';

export interface Wallet {
  id: string;
  name: string;
  type: WalletType;
  accountNumber?: string;
  balance: number; // in Rupees
  initialAllocation: number;
  icon: string;
  badgeText: string;
  isOnline?: boolean; // true for bank & UPI, false for physical cash
}

export type TransactionType = 'expense' | 'income' | 'transfer' | 'refund';

export type CategoryKey =
  | 'canteen'
  | 'study'
  | 'commute'
  | 'hangouts'
  | 'tech'
  | 'college_fees'
  | 'hostel'
  | 'pocket_money'
  | 'scholarship'
  | 'savings'
  | string;

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar: string; // emoji or avatar identifier
  monthlyAllowance: number;
  dailySpendingLimitMode: 'auto' | 'custom';
  customDailyLimit: number; // in Rupees
  allowanceDayOfMonth: number; // day of month, e.g. 1
  alertThresholdPercent: number; // e.g. 90
}

export interface Transaction {
  id: string;
  title: string;
  amount: number; // in Rupees
  type: TransactionType;
  category: CategoryKey;
  walletId: string;
  date: string; // ISO string or readable
  time: string;
  note?: string;
  upiRef?: string;
  isDuplicate?: boolean; // Flagged duplicate, never silently discarded
}

export interface BudgetCategory {
  key: CategoryKey;
  name: string;
  allocated: number;
  spent: number;
  icon: string;
  color: string;
}

export interface SavingsGoal {
  id: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string;
  category: string;
  streakDays: number;
  icon: string;
}

export interface CampusDue {
  id: string;
  title: string;
  amount: number;
  dueDate: string;
  type: 'tuition' | 'hostel' | 'mess' | 'exam' | 'stipend';
  isCredit?: boolean;
  status: 'pending' | 'settled';
  description?: string;
}

export interface SplitMember {
  id: string;
  name: string;
  upiId?: string;
  amountOwed: number; // in Rupees (calculated in integer paise)
  paidAmount: number; // in Rupees
}

export interface BillSplit {
  id: string;
  title: string;
  category: 'rent' | 'mess' | 'electricity' | 'wifi' | 'project' | 'food' | 'other';
  totalAmount: number; // in Rupees
  splitType: 'equal' | 'custom';
  paidBy: string; // member id who paid
  payerUpi: string;
  members: SplitMember[];
  date: string;
  settled: boolean;
  notes?: string;
}
