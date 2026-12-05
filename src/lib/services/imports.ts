/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  Transaction,
  Wallet,
  BudgetCategory,
  BillSplit,
  SplitMember,
  TransactionType,
  CategoryKey,
} from '../../types';
import {
  formatINR,
  formatIndianNumber,
  formatRelativeDate,
  getDaysLeftInMonth,
} from '../../utils/formatters';

/**
 * Rupee to Paise conversion utilities.
 * 1 Rupee = 100 Paise.
 * Guarantees integer math across all financial calculations.
 */
export function rupeesToPaise(rupees: number): number {
  return Math.round(rupees * 100);
}

export function paiseToRupees(paise: number): number {
  return Math.round(paise) / 100;
}

export function formatPaiseToINR(paise: number, showDecimals: boolean = false): string {
  return formatINR(paiseToRupees(paise), showDecimals);
}

/**
 * Calculates the Daily Spending Pace in exact integer paise.
 * Safe-to-spend per day until the next allowance.
 */
export interface SpendingPaceResult {
  safeDailyPaise: number;
  todaySpentPaise: number;
  remainingAllowancePaise: number;
  daysUntilNextAllowance: number;
  isOnTrack: boolean;
  paceRatio: number; // percentage of pace consumed today (0 - 100+)
  deltaPaise: number; // positive = buffer remaining, negative = over pace
}

export function calculateDailySpendingPace(
  availableLiquidPaise: number,
  todaySpentPaise: number,
  daysUntilNextAllowance: number = getDaysLeftInMonth()
): SpendingPaceResult {
  const days = Math.max(1, daysUntilNextAllowance);
  const remainingAllowancePaise = Math.max(0, availableLiquidPaise);

  // Exact integer paise division
  const safeDailyPaise = Math.floor(remainingAllowancePaise / days);
  const deltaPaise = safeDailyPaise - todaySpentPaise;
  const isOnTrack = todaySpentPaise <= safeDailyPaise;
  const paceRatio =
    safeDailyPaise > 0
      ? Math.min(200, Math.round((todaySpentPaise / safeDailyPaise) * 100))
      : todaySpentPaise > 0
      ? 100
      : 0;

  return {
    safeDailyPaise,
    todaySpentPaise,
    remainingAllowancePaise,
    daysUntilNextAllowance: days,
    isOnTrack,
    paceRatio,
    deltaPaise,
  };
}

/**
 * Accounting Rules Engine:
 * 1. Transfers are NEVER income or expenses (they only reallocate assets between accounts).
 * 2. Refunds are accounted separately from income.
 * 3. Shared bill settlements do not distort personal income or personal expense.
 * 4. Duplicate transactions are flagged and never silently discarded.
 */

export function calculatePersonalTotals(transactions: Transaction[]): {
  incomePaise: number;
  expensesPaise: number;
  refundsPaise: number;
  transfersPaise: number;
} {
  let incomePaise = 0;
  let expensesPaise = 0;
  let refundsPaise = 0;
  let transfersPaise = 0;

  for (const tx of transactions) {
    const amtPaise = rupeesToPaise(tx.amount);
    if (tx.type === 'expense') {
      expensesPaise += amtPaise;
    } else if (tx.type === 'income') {
      incomePaise += amtPaise;
    } else if (tx.type === 'refund') {
      refundsPaise += amtPaise;
    } else if (tx.type === 'transfer') {
      transfersPaise += amtPaise;
    }
  }

  return { incomePaise, expensesPaise, refundsPaise, transfersPaise };
}

/**
 * Checks for duplicate transactions.
 * Returns the matching duplicate if found, otherwise null.
 */
export function detectDuplicateTransaction(
  candidate: {
    title: string;
    amount: number;
    walletId: string;
    category: CategoryKey;
    type: TransactionType;
  },
  existingTransactions: Transaction[]
): Transaction | null {
  const candidateAmtPaise = rupeesToPaise(candidate.amount);
  const candidateNormTitle = candidate.title.trim().toLowerCase();

  for (const tx of existingTransactions) {
    const txAmtPaise = rupeesToPaise(tx.amount);
    const txNormTitle = tx.title.trim().toLowerCase();

    // Check same amount, same wallet, and identical or very similar title
    if (
      txAmtPaise === candidateAmtPaise &&
      tx.walletId === candidate.walletId &&
      tx.type === candidate.type &&
      (txNormTitle === candidateNormTitle || tx.category === candidate.category)
    ) {
      // Check if it occurred today or within the last 24 hours
      const txTime = new Date(tx.date).getTime();
      const now = Date.now();
      if (Math.abs(now - txTime) < 24 * 60 * 60 * 1000) {
        return tx;
      }
    }
  }

  return null;
}

/**
 * Shared Bill Split Accounting:
 * When you pay a shared bill of ₹1,200 for 4 people:
 * - Your true expense is only ₹300 (your share).
 * - The remaining ₹900 is receivable, NOT an expense.
 * - When friends settle (₹300 each), each settlement is a 'refund', NOT new income.
 */
export function calculateSplitPersonalImpact(
  totalBillPaise: number,
  yourSharePaise: number,
  youPaidPaise: number
): {
  truePersonalExpensePaise: number;
  receivablePaise: number;
  settledSoFarPaise: number;
  remainingOwedPaise: number;
} {
  const truePersonalExpensePaise = yourSharePaise;
  const receivablePaise = Math.max(0, youPaidPaise - yourSharePaise);
  return {
    truePersonalExpensePaise,
    receivablePaise,
    settledSoFarPaise: 0,
    remainingOwedPaise: receivablePaise,
  };
}

// Re-export common utilities for smooth external service consumption
export {
  formatINR,
  formatIndianNumber,
  formatRelativeDate,
  getDaysLeftInMonth,
};
