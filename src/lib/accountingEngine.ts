/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type {
  BudgetCategory,
  CampusDue,
  CategoryKey,
  SplitMember,
  Transaction,
  TransactionType,
  Wallet,
} from '../types/index.ts';

export function rupeesToPaise(rupees: number): number {
  if (!Number.isFinite(rupees)) return 0;
  return Math.round(rupees * 100);
}

export function paiseToRupees(paise: number): number {
  if (!Number.isFinite(paise)) return 0;
  return Math.round(paise) / 100;
}

export function getDaysUntilNextAllowance(allowanceDayOfMonth: number = 1, now: Date = new Date()): number {
  const safeDay = Math.min(31, Math.max(1, Math.floor(allowanceDayOfMonth || 1)));
  const todayYear = now.getFullYear();
  const todayMonth = now.getMonth();
  const todayDate = now.getDate();

  if (safeDay === 1) {
    const endOfMonth = new Date(todayYear, todayMonth + 1, 0);
    return Math.max(1, endOfMonth.getDate() - todayDate + 1);
  }

  let nextPayday = new Date(todayYear, todayMonth, safeDay);
  if (todayDate >= safeDay) {
    nextPayday = new Date(todayYear, todayMonth + 1, safeDay);
  }
  const msPerDay = 24 * 60 * 60 * 1000;
  const startToday = new Date(todayYear, todayMonth, todayDate).getTime();
  const diff = Math.ceil((nextPayday.getTime() - startToday) / msPerDay);
  return Math.max(1, diff);
}

export interface PaceCalculationInput {
  availableBalanceRupees: number;
  todaySpentRupees: number;
  allowanceDayOfMonth?: number;
  daysUntilAllowanceOverride?: number;
  limitMode?: 'auto' | 'custom';
  customDailyLimitRupees?: number;
}

export interface PaceCalculationResult {
  safeDailyPaise: number;
  effectiveDailyLimitPaise: number;
  todaySpentPaise: number;
  remainingAllowancePaise: number;
  daysUntilNextAllowance: number;
  isOnTrack: boolean;
  paceRatio: number;
  deltaPaise: number;
  limitMode: 'auto' | 'custom';
}

export function calculatePaceServer(input: PaceCalculationInput): PaceCalculationResult {
  const days = Math.max(
    1,
    Math.min(
      31,
      Math.floor(
        input.daysUntilAllowanceOverride ??
          getDaysUntilNextAllowance(input.allowanceDayOfMonth ?? 1)
      )
    )
  );
  const remainingAllowancePaise = Math.max(0, rupeesToPaise(input.availableBalanceRupees));
  const todaySpentPaise = Math.max(0, rupeesToPaise(input.todaySpentRupees));

  const safeDailyPaise = Math.floor(remainingAllowancePaise / days);
  const limitMode = input.limitMode === 'custom' ? 'custom' : 'auto';
  const customPaise = Math.max(0, rupeesToPaise(input.customDailyLimitRupees ?? 0));
  const effectiveDailyLimitPaise =
    limitMode === 'custom' && customPaise > 0 ? customPaise : safeDailyPaise;

  const deltaPaise = effectiveDailyLimitPaise - todaySpentPaise;
  const isOnTrack = todaySpentPaise <= effectiveDailyLimitPaise;
  const paceRatio =
    effectiveDailyLimitPaise > 0
      ? Math.min(200, Math.round((todaySpentPaise / effectiveDailyLimitPaise) * 100))
      : todaySpentPaise > 0
      ? 100
      : 0;

  return {
    safeDailyPaise,
    effectiveDailyLimitPaise,
    todaySpentPaise,
    remainingAllowancePaise,
    daysUntilNextAllowance: days,
    isOnTrack,
    paceRatio,
    deltaPaise,
    limitMode,
  };
}

export interface TransactionValidationInput {
  title: string;
  amount: number;
  type: TransactionType;
  category: CategoryKey;
  walletId: string;
  note?: string;
  existingTransactions?: Pick<Transaction, 'id' | 'title' | 'amount' | 'walletId' | 'category' | 'type' | 'date'>[];
}

export interface TransactionValidationResult {
  valid: boolean;
  error?: string;
  normalizedTitle: string;
  amountPaise: number;
  amountRupees: number;
  walletDeltaRupees: number;
  categorySpentDeltaRupees: number;
  isDuplicate: boolean;
  duplicateMatchId: string | null;
}

export function validateAndComputeTransaction(
  input: TransactionValidationInput
): TransactionValidationResult {
  const normalizedTitle = String(input.title || '').trim().slice(0, 140);
  if (!normalizedTitle) {
    return {
      valid: false,
      error: 'Transaction title is required.',
      normalizedTitle: '',
      amountPaise: 0,
      amountRupees: 0,
      walletDeltaRupees: 0,
      categorySpentDeltaRupees: 0,
      isDuplicate: false,
      duplicateMatchId: null,
    };
  }

  const validTypes: TransactionType[] = ['expense', 'income', 'transfer', 'refund'];
  if (!validTypes.includes(input.type)) {
    return {
      valid: false,
      error: 'Invalid transaction type.',
      normalizedTitle,
      amountPaise: 0,
      amountRupees: 0,
      walletDeltaRupees: 0,
      categorySpentDeltaRupees: 0,
      isDuplicate: false,
      duplicateMatchId: null,
    };
  }

  const amountPaise = rupeesToPaise(Number(input.amount));
  if (!Number.isFinite(amountPaise) || amountPaise <= 0 || amountPaise > rupeesToPaise(100000000)) {
    return {
      valid: false,
      error: 'Amount must be greater than ₹0.',
      normalizedTitle,
      amountPaise: 0,
      amountRupees: 0,
      walletDeltaRupees: 0,
      categorySpentDeltaRupees: 0,
      isDuplicate: false,
      duplicateMatchId: null,
    };
  }

  const amountRupees = paiseToRupees(amountPaise);
  const walletDeltaRupees =
    input.type === 'income' || input.type === 'refund' ? amountRupees : -amountRupees;

  const categorySpentDeltaRupees =
    input.type === 'expense'
      ? amountRupees
      : input.type === 'refund'
      ? -amountRupees
      : 0;

  let duplicateMatchId: string | null = null;
  const nowMs = Date.now();
  const normLower = normalizedTitle.toLowerCase();

  for (const existing of input.existingTransactions || []) {
    if (
      rupeesToPaise(existing.amount) === amountPaise &&
      existing.walletId === input.walletId &&
      existing.type === input.type &&
      (existing.title.trim().toLowerCase() === normLower || existing.category === input.category)
    ) {
      const existingMs = new Date(existing.date).getTime();
      if (Number.isFinite(existingMs) && Math.abs(nowMs - existingMs) < 24 * 60 * 60 * 1000) {
        duplicateMatchId = existing.id;
        break;
      }
    }
  }

  return {
    valid: true,
    normalizedTitle,
    amountPaise,
    amountRupees,
    walletDeltaRupees,
    categorySpentDeltaRupees,
    isDuplicate: duplicateMatchId !== null,
    duplicateMatchId,
  };
}

export interface SplitMemberInput {
  id: string;
  name: string;
  upiId?: string;
  customAmountRupees?: number;
}

export function calculateSplitSharesPaise(params: {
  totalAmountRupees: number;
  splitType: 'equal' | 'custom';
  paidBy: string;
  members: SplitMemberInput[];
}): { valid: boolean; error?: string; members: SplitMember[]; totalPaise: number } {
  const totalPaise = rupeesToPaise(Number(params.totalAmountRupees));
  if (totalPaise <= 0) {
    return { valid: false, error: 'Total bill amount must be greater than ₹0.', members: [], totalPaise: 0 };
  }

  const cleanMembers = params.members
    .map((m) => ({
      ...m,
      name: String(m.name || '').trim().slice(0, 80),
      upiId: m.upiId ? String(m.upiId).trim().slice(0, 100) : undefined,
    }))
    .filter((m) => m.name.length > 0);

  if (cleanMembers.length === 0 || cleanMembers.length > 20) {
    return { valid: false, error: 'Between 1 and 20 participants are required.', members: [], totalPaise: 0 };
  }

  const resultMembers: SplitMember[] = [];

  if (params.splitType === 'equal') {
    const baseSharePaise = Math.floor(totalPaise / cleanMembers.length);
    const remainderPaise = totalPaise - baseSharePaise * cleanMembers.length;

    cleanMembers.forEach((m, index) => {
      const sharePaise = baseSharePaise + (index < remainderPaise ? 1 : 0);
      const isPayer =
        params.paidBy === 'you'
          ? index === 0
          : m.name.toLowerCase().includes(params.paidBy.toLowerCase());

      resultMembers.push({
        id: m.id,
        name: m.name,
        upiId: m.upiId,
        amountOwed: paiseToRupees(sharePaise),
        paidAmount: isPayer ? paiseToRupees(totalPaise) : 0,
      });
    });
  } else {
    let customSumPaise = 0;
    cleanMembers.forEach((m, index) => {
      const customPaise = Math.max(0, rupeesToPaise(Number(m.customAmountRupees || 0)));
      customSumPaise += customPaise;
      const isPayer =
        params.paidBy === 'you'
          ? index === 0
          : m.name.toLowerCase().includes(params.paidBy.toLowerCase());

      resultMembers.push({
        id: m.id,
        name: m.name,
        upiId: m.upiId,
        amountOwed: paiseToRupees(customPaise),
        paidAmount: isPayer ? paiseToRupees(totalPaise) : 0,
      });
    });

    if (customSumPaise !== totalPaise) {
      return {
        valid: false,
        error: `Custom shares sum to ₹${paiseToRupees(customSumPaise)}, which does not match bill total ₹${paiseToRupees(totalPaise)}.`,
        members: resultMembers,
        totalPaise,
      };
    }
  }

  return { valid: true, members: resultMembers, totalPaise };
}

export interface PersonalSummaryResult {
  totalLiquidPaise: number;
  onlineBalancePaise: number;
  cashBalancePaise: number;
  incomePaise: number;
  expensesPaise: number;
  refundsPaise: number;
  transfersPaise: number;
  pendingDuesPaise: number;
  totalBudgetAllocatedPaise: number;
  totalBudgetSpentPaise: number;
}

export function computeFinancialSummary(params: {
  wallets: Wallet[];
  transactions: Transaction[];
  categories: BudgetCategory[];
  dues: CampusDue[];
}): PersonalSummaryResult {
  let totalLiquidPaise = 0;
  let onlineBalancePaise = 0;
  let cashBalancePaise = 0;

  for (const w of params.wallets) {
    const bal = Math.max(0, rupeesToPaise(w.balance));
    totalLiquidPaise += bal;
    if (w.isOnline === false || w.type === 'cash') {
      cashBalancePaise += bal;
    } else {
      onlineBalancePaise += bal;
    }
  }

  let incomePaise = 0;
  let expensesPaise = 0;
  let refundsPaise = 0;
  let transfersPaise = 0;

  for (const tx of params.transactions) {
    const amt = Math.max(0, rupeesToPaise(tx.amount));
    if (tx.type === 'income') incomePaise += amt;
    else if (tx.type === 'expense') expensesPaise += amt;
    else if (tx.type === 'refund') refundsPaise += amt;
    else if (tx.type === 'transfer') transfersPaise += amt;
  }

  const pendingDuesPaise = params.dues
    .filter((d) => d.status === 'pending' && !d.isCredit)
    .reduce((sum, d) => sum + Math.max(0, rupeesToPaise(d.amount)), 0);

  const totalBudgetAllocatedPaise = params.categories.reduce(
    (sum, c) => sum + Math.max(0, rupeesToPaise(c.allocated)),
    0
  );
  const totalBudgetSpentPaise = params.categories.reduce(
    (sum, c) => sum + Math.max(0, rupeesToPaise(c.spent)),
    0
  );

  return {
    totalLiquidPaise,
    onlineBalancePaise,
    cashBalancePaise,
    incomePaise,
    expensesPaise,
    refundsPaise,
    transfersPaise,
    pendingDuesPaise,
    totalBudgetAllocatedPaise,
    totalBudgetSpentPaise,
  };
}
