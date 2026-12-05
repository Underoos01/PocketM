import assert from 'node:assert/strict';
import test from 'node:test';
import {
  calculatePaceServer,
  calculateSplitSharesPaise,
  computeFinancialSummary,
  validateAndComputeTransaction,
} from '../src/lib/accountingEngine.ts';
import { createApiApp } from '../server.ts';

test('calculatePaceServer uses exact integer paise math and respects custom cap', () => {
  const autoPace = calculatePaceServer({
    availableBalanceRupees: 3000,
    todaySpentRupees: 150,
    daysUntilAllowanceOverride: 10,
    limitMode: 'auto',
  });
  assert.equal(autoPace.safeDailyPaise, 30000); // ₹300/day
  assert.equal(autoPace.effectiveDailyLimitPaise, 30000);
  assert.equal(autoPace.isOnTrack, true);
  assert.equal(autoPace.paceRatio, 50);

  const customOver = calculatePaceServer({
    availableBalanceRupees: 3000,
    todaySpentRupees: 275,
    daysUntilAllowanceOverride: 10,
    limitMode: 'custom',
    customDailyLimitRupees: 250,
  });
  assert.equal(customOver.effectiveDailyLimitPaise, 25000);
  assert.equal(customOver.isOnTrack, false);
  assert.equal(customOver.deltaPaise, -2500);
});

test('validateAndComputeTransaction flags duplicates within 24h without discarding', () => {
  const nowIso = new Date().toISOString();
  const result = validateAndComputeTransaction({
    title: 'Campus Canteen Thali',
    amount: 85,
    type: 'expense',
    category: 'canteen',
    walletId: 'w-2',
    existingTransactions: [
      {
        id: 'tx-prev',
        title: 'Campus Canteen Thali',
        amount: 85,
        type: 'expense',
        category: 'canteen',
        walletId: 'w-2',
        date: nowIso,
      },
    ],
  });

  assert.equal(result.valid, true);
  assert.equal(result.isDuplicate, true);
  assert.equal(result.duplicateMatchId, 'tx-prev');
  assert.equal(result.walletDeltaRupees, -85);
  assert.equal(result.categorySpentDeltaRupees, 85);
});

test('computeFinancialSummary keeps transfers neutral and refunds separate from income', () => {
  const summary = computeFinancialSummary({
    wallets: [
      { id: 'w-1', name: 'Bank', type: 'bank', balance: 2000, initialAllocation: 0, icon: 'Building2', badgeText: 'Bank', isOnline: true },
      { id: 'w-3', name: 'Cash', type: 'cash', balance: 500, initialAllocation: 0, icon: 'Banknote', badgeText: 'Cash', isOnline: false },
    ],
    transactions: [
      { id: 't1', title: 'Allowance', amount: 3000, type: 'income', category: 'pocket_money', walletId: 'w-1', date: '2026-12-01', time: '9:00 AM' },
      { id: 't2', title: 'Books', amount: 500, type: 'expense', category: 'study', walletId: 'w-1', date: '2026-12-02', time: '10:00 AM' },
      { id: 't3', title: 'ATM Withdraw', amount: 500, type: 'transfer', category: 'savings', walletId: 'w-3', date: '2026-12-02', time: '11:00 AM' },
      { id: 't4', title: 'Split Settlement', amount: 250, type: 'refund', category: 'study', walletId: 'w-1', date: '2026-12-03', time: '12:00 PM' },
    ],
    categories: [],
    dues: [],
  });

  assert.equal(summary.totalLiquidPaise, 250000);
  assert.equal(summary.onlineBalancePaise, 200000);
  assert.equal(summary.cashBalancePaise, 50000);
  assert.equal(summary.incomePaise, 300000);
  assert.equal(summary.expensesPaise, 50000);
  assert.equal(summary.transfersPaise, 50000);
  assert.equal(summary.refundsPaise, 25000);
});

test('calculateSplitSharesPaise distributes exact paise with zero rounding drift', () => {
  const split = calculateSplitSharesPaise({
    totalAmountRupees: 100,
    splitType: 'equal',
    paidBy: 'you',
    members: [
      { id: 'm1', name: 'You' },
      { id: 'm2', name: 'A' },
      { id: 'm3', name: 'B' },
    ],
  });
  assert.equal(split.valid, true);
  assert.equal(split.totalPaise, 10000);
  const totalDistributedPaise = split.members.reduce(
    (sum, m) => sum + Math.round(m.amountOwed * 100),
    0
  );
  assert.equal(totalDistributedPaise, 10000);
});

import { once } from 'node:events';

test('Express API health check works and protected routes enforce authentication', async () => {
  const app = createApiApp();
  const server = app.listen(0, '127.0.0.1');

  try {
    await once(server, 'listening');
    const address = server.address();
    assert(address && typeof address === 'object');
    const baseUrl = `http://127.0.0.1:${address.port}`;

    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const healthJson = (await healthRes.json()) as { ok: boolean; service: string };
    assert.equal(healthJson.ok, true);
    assert.equal(healthJson.service, 'rupeeflow');

    const unauthPace = await fetch(`${baseUrl}/api/pace/calculate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ availableBalanceRupees: 1000, todaySpentRupees: 0 }),
    });
    assert.equal(unauthPace.status, 401);

    const badTokenPace = await fetch(`${baseUrl}/api/pace/calculate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer invalid.jwt.token',
      },
      body: JSON.stringify({ availableBalanceRupees: 1000, todaySpentRupees: 0 }),
    });
    assert.equal(badTokenPace.status, 401);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});
