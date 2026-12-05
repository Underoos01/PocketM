import { Wallet, Transaction, BudgetCategory, SavingsGoal, CampusDue, BillSplit } from '../types';

export const INITIAL_WALLETS: Wallet[] = [
  {
    id: 'w-1',
    name: 'State Bank Student A/C',
    type: 'bank',
    accountNumber: '•••• 4092',
    balance: 0,
    initialAllocation: 0,
    icon: 'Building2',
    badgeText: 'Primary Bank',
    isOnline: true,
  },
  {
    id: 'w-2',
    name: 'Campus UPI (GPay/PhonePe)',
    type: 'campus_card',
    accountNumber: 'Primary UPI',
    balance: 0,
    initialAllocation: 0,
    icon: 'QrCode',
    badgeText: 'UPI Online',
    isOnline: true,
  },
  {
    id: 'w-3',
    name: 'Cash in Pocket',
    type: 'cash',
    accountNumber: 'Physical Wallet',
    balance: 0,
    initialAllocation: 0,
    icon: 'Banknote',
    badgeText: 'Cash',
    isOnline: false,
  },
  {
    id: 'w-4',
    name: 'Semester Savings Stash',
    type: 'savings',
    accountNumber: 'High Yield Stash',
    balance: 0,
    initialAllocation: 0,
    icon: 'ShieldCheck',
    badgeText: 'Savings',
    isOnline: true,
  },
];

export const INITIAL_CATEGORIES: BudgetCategory[] = [
  {
    key: 'canteen',
    name: 'College Canteen & Snacks',
    allocated: 0,
    spent: 0,
    icon: 'UtensilsCrossed',
    color: '#0D5C63',
  },
  {
    key: 'commute',
    name: 'Metro & Auto Commute',
    allocated: 0,
    spent: 0,
    icon: 'BusFront',
    color: '#D97706',
  },
  {
    key: 'study',
    name: 'Books, Xerox & Project Prints',
    allocated: 0,
    spent: 0,
    icon: 'BookOpen',
    color: '#10B981',
  },
  {
    key: 'hangouts',
    name: 'Cafe & Classmate Hangouts',
    allocated: 0,
    spent: 0,
    icon: 'Coffee',
    color: '#EF4444',
  },
  {
    key: 'tech',
    name: 'Tech & Subscriptions',
    allocated: 0,
    spent: 0,
    icon: 'Laptop',
    color: '#8B5CF6',
  },
  {
    key: 'college_fees',
    name: 'Semester Fees & Forms',
    allocated: 0,
    spent: 0,
    icon: 'GraduationCap',
    color: '#0284C7',
  },
];

export const INITIAL_TRANSACTIONS: Transaction[] = [];

export const INITIAL_GOALS: SavingsGoal[] = [];

export const INITIAL_CAMPUS_DUES: CampusDue[] = [];

export const INITIAL_BILL_SPLITS: BillSplit[] = [];
