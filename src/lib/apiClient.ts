/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { auth } from './firebase';
import type {
  BudgetCategory,
  CampusDue,
  CategoryKey,
  SplitMember,
  Transaction,
  TransactionType,
  Wallet,
} from '../types';
import type {
  PaceCalculationResult,
  PersonalSummaryResult,
  TransactionValidationResult,
} from './accountingEngine';

async function authorizedPost<T>(endpoint: string, payload: unknown): Promise<T> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('Please sign in to access this service.');
  }

  const token = await currentUser.getIdToken();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    const data = (await response.json().catch(() => ({}))) as { error?: string } & T;
    if (!response.ok) {
      throw new Error(data.error || `Request failed with status ${response.status}`);
    }
    return data;
  } finally {
    clearTimeout(timer);
  }
}

export async function calculatePaceApi(params: {
  availableBalanceRupees: number;
  todaySpentRupees: number;
  allowanceDayOfMonth: number;
  limitMode: 'auto' | 'custom';
  customDailyLimitRupees: number;
}): Promise<PaceCalculationResult> {
  const res = await authorizedPost<{ pace: PaceCalculationResult }>('/api/pace/calculate', params);
  return res.pace;
}

export async function validateTransactionApi(params: {
  title: string;
  amount: number;
  type: TransactionType;
  category: CategoryKey;
  walletId: string;
  note?: string;
  existingTransactions: Transaction[];
}): Promise<TransactionValidationResult> {
  const res = await authorizedPost<{ validation: TransactionValidationResult }>(
    '/api/transactions/validate',
    {
      ...params,
      existingTransactions: params.existingTransactions.slice(0, 100).map((t) => ({
        id: t.id,
        title: t.title,
        amount: t.amount,
        walletId: t.walletId,
        category: t.category,
        type: t.type,
        date: t.date,
      })),
    }
  );
  return res.validation;
}

export async function calculateBillSplitApi(params: {
  totalAmount: number;
  splitType: 'equal' | 'custom';
  paidBy: string;
  members: { id: string; name: string; upiId?: string; customAmountRupees?: number }[];
}): Promise<{ totalPaise: number; members: SplitMember[] }> {
  return authorizedPost<{ totalPaise: number; members: SplitMember[] }>(
    '/api/splits/calculate',
    params
  );
}

export async function computeSummaryApi(params: {
  wallets: Wallet[];
  transactions: Transaction[];
  categories: BudgetCategory[];
  dues: CampusDue[];
}): Promise<PersonalSummaryResult> {
  const res = await authorizedPost<{ summary: PersonalSummaryResult }>(
    '/api/analytics/summary',
    params
  );
  return res.summary;
}
