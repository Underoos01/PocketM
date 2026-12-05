import React, { useState } from 'react';
import { Wallet, Transaction, BudgetCategory, UserProfile } from '../types';
import { HeroWalletCard } from './HeroWalletCard';
import { DailySpendingPaceCard } from './DailySpendingPaceCard';
import { CategoryPieChart } from './CategoryPieChart';
import { TransactionItem } from './TransactionItem';
import { formatIndianNumber } from '../utils/formatters';
import {
  Users,
  Search,
  Plus,
  Receipt,
  X,
  PieChart,
  ArrowRight,
  AlertCircle,
  Inbox,
} from 'lucide-react';

import { PWAInstallButton } from './PWAInstallButton';

interface OverviewViewProps {
  wallets: Wallet[];
  transactions: Transaction[];
  categories: BudgetCategory[];
  selectedWalletId: string;
  onSelectWallet: (walletId: string) => void;
  onOpenAddExpense: () => void;
  onOpenAddIncome: () => void;
  onOpenTransferModal: () => void;
  onOpenSplitTool: () => void;
  onOpenSimulator: () => void;
  onNavigateToBudgets: () => void;
  pendingDuesTotal: number;
  currentUser?: UserProfile | null;
  daysUntilAllowance?: number;
  onOpenPersonalization?: () => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  wallets,
  transactions,
  categories,
  selectedWalletId,
  onSelectWallet,
  onOpenAddExpense,
  onOpenAddIncome,
  onOpenTransferModal,
  onOpenSplitTool,
  onOpenSimulator,
  onNavigateToBudgets,
  pendingDuesTotal,
  currentUser,
  daysUntilAllowance,
  onOpenPersonalization,
}) => {
  const [filterType, setFilterType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);

  // Total balance and today's spend
  const totalBalance = wallets.reduce((sum, w) => sum + w.balance, 0);

  const todayDate = new Date().toDateString();
  const todaySpent = transactions
    .filter((tx) => {
      const txDate = new Date(tx.date).toDateString();
      return txDate === todayDate && tx.type === 'expense';
    })
    .reduce((sum, tx) => sum + tx.amount, 0);

  // Overall budget envelope progress
  const totalAllocated = categories.reduce((sum, c) => sum + c.allocated, 0);
  const totalSpentMonth = categories.reduce((sum, c) => sum + c.spent, 0);
  const overallBudgetPercent =
    totalAllocated > 0 ? Math.min(100, Math.round((totalSpentMonth / totalAllocated) * 100)) : 0;

  // Filter transactions simply (no sub-branches)
  const filteredTransactions = transactions.filter((tx) => {
    if (selectedWalletId !== 'all' && tx.walletId !== selectedWalletId) {
      return false;
    }
    if (filterType !== 'all' && tx.type !== filterType) {
      return false;
    }
    if (
      searchQuery.trim() &&
      !tx.title.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !tx.category.toLowerCase().includes(searchQuery.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-4">
      {/* Personalized Student Greeting Banner */}
      {currentUser && (
        <div className="rounded-[18px] p-3.5 bg-gradient-to-r from-[#0D5C63]/10 via-[#0D5C63]/5 to-transparent border border-[#0D5C63]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-full bg-white shadow-2xs border border-[#0D5C63]/20 flex items-center justify-center text-xl shrink-0">
              {currentUser.avatar || '🎓'}
            </span>
            <div>
              <div className="flex items-center gap-2 leading-tight">
                <span className="text-[14px] font-bold text-[#0F172A]">
                  Welcome back, {currentUser.name}
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#ECFDF5] text-[#0D5C63] border border-[#10B981]/25">
                  {currentUser.dailySpendingLimitMode === 'auto' ? 'Dynamic Pace' : `Fixed ₹${currentUser.customDailyLimit}/day`}
                </span>
              </div>
              <span className="text-[11px] text-[#64748B] block mt-0.5">
                Monthly Allowance: ₹{currentUser.monthlyAllowance.toLocaleString('en-IN')} • Payday: Day {currentUser.allowanceDayOfMonth} of month
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <PWAInstallButton />
            {onOpenPersonalization && (
              <button
                onClick={onOpenPersonalization}
                className="px-3 py-1.5 rounded-[10px] bg-white hover:bg-[#F8FAFC] border border-[#CBD5E1] text-[12px] font-semibold text-[#0D5C63] shadow-2xs transition-all cursor-pointer flex items-center gap-1"
              >
                <span>Personalize</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* 1. Focused Balance with Cash/Online Split & Quick Actions (Income, Expense, Transfer) */}
      <HeroWalletCard
        wallets={wallets}
        selectedWalletId={selectedWalletId}
        onSelectWallet={onSelectWallet}
        onOpenAddExpense={onOpenAddExpense}
        onOpenAddIncome={onOpenAddIncome}
        onOpenTransferModal={onOpenTransferModal}
      />

      {/* 2. "Daily spending pace" Card with Custom Limit Support */}
      <DailySpendingPaceCard
        totalAvailableBalance={totalBalance}
        todaySpent={todaySpent}
        daysUntilAllowance={daysUntilAllowance}
        customDailyLimit={currentUser?.customDailyLimit}
        limitMode={currentUser?.dailySpendingLimitMode}
        onOpenSimulator={onOpenSimulator}
        onOpenPersonalization={onOpenPersonalization}
      />

      {/* 3. Category Spending Pie Chart (Shows all categories in which user has spent) */}
      <CategoryPieChart
        categories={categories}
        onOpenAddExpense={onOpenAddExpense}
      />

      {/* 4. Monthly Envelopes Progress */}
      <div className="rounded-[20px] p-4.5 bg-white border border-[#E2E8F0] shadow-card-level-1">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-[10px] bg-[#ECFDF5] flex items-center justify-center text-[#0D5C63]">
              <PieChart className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-[14px] font-semibold text-[#0F172A] leading-tight">
                Monthly Envelopes
              </h4>
              <span className="text-[11px] text-[#64748B]">
                {totalAllocated > 0
                  ? `₹${formatIndianNumber(totalSpentMonth)} of ₹${formatIndianNumber(totalAllocated)} spent (${overallBudgetPercent}%)`
                  : `₹${formatIndianNumber(totalSpentMonth)} spent total`}
              </span>
            </div>
          </div>

          <button
            onClick={onNavigateToBudgets}
            className="text-[12px] font-semibold text-[#0D5C63] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <span>Adjust Envelopes</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Linear progress bar */}
        {totalAllocated > 0 ? (
          <div className="w-full h-[8px] bg-[#E2E8F0] rounded-[4px] overflow-hidden my-2">
            <div
              className={`h-full rounded-[4px] transition-all duration-500 ${
                overallBudgetPercent >= 90 ? 'bg-[#EF4444]' : 'bg-[#0D5C63]'
              }`}
              style={{ width: `${overallBudgetPercent}%` }}
            />
          </div>
        ) : (
          <div className="my-2 py-1 text-[11px] text-[#64748B]">
            Envelope budget caps are currently at ₹0. Tap "Adjust Envelopes" to set monthly spending targets.
          </div>
        )}

        {/* Category Spent Badges */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-1">
          {categories.map((c) => (
            <div
              key={c.key}
              className="px-2.5 py-1 rounded-[10px] bg-[#F8FAFC] border border-[#E2E8F0] text-[11px] text-[#475569] whitespace-nowrap flex items-center gap-1.5"
            >
              <span className="font-medium">{c.name.split('&')[0].trim()}</span>
              <span className="font-bold tabular-nums text-[#0D5C63]">
                ₹{formatIndianNumber(c.spent)}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 5. Recent Transactions (Clean, focused, no sub-branches) */}
      <div className="rounded-[20px] bg-white border border-[#E2E8F0] shadow-card-level-1 overflow-hidden">
        {/* Header & Filter Controls */}
        <div className="p-4 border-b border-[#E2E8F0] space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h3 className="text-[15px] font-semibold text-[#0F172A]">
                Recent Transactions
              </h3>
              <span className="text-[12px] text-[#64748B]">
                ({filteredTransactions.length})
              </span>
            </div>

            <button
              onClick={onOpenAddExpense}
              className="text-[12px] font-semibold text-[#0D5C63] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Record</span>
            </button>
          </div>

          {/* Simple Search & Segmented Filter */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search canteen, metro, books..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-[36px] pl-9 pr-3 rounded-[10px] bg-[#F8FAFC] border border-[#CBD5E1]/60 text-[13px] text-[#0F172A] focus:outline-none focus:border-[#0D5C63] focus:bg-white transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#0F172A]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Filter buttons */}
            <div className="flex items-center gap-1 bg-[#F1F5F9] p-0.5 rounded-[10px] shrink-0 overflow-x-auto no-scrollbar">
              {[
                { id: 'all', label: 'All' },
                { id: 'expense', label: 'Expenses' },
                { id: 'income', label: 'Income' },
                { id: 'transfer', label: 'Transfers' },
                { id: 'refund', label: 'Refunds' },
              ].map((f) => (
                <button
                  key={f.id}
                  onClick={() => setFilterType(f.id)}
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded-[8px] transition-all whitespace-nowrap cursor-pointer ${
                    filterType === f.id
                      ? 'bg-white text-[#0D5C63] shadow-xs'
                      : 'text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Transaction Rows */}
        <div className="divide-y divide-[#E2E8F0]/70">
          {filteredTransactions.length === 0 ? (
            <div className="p-8 text-center text-[#64748B]">
              <div className="w-12 h-12 mx-auto rounded-full bg-[#F1F5F9] flex items-center justify-center text-[#94A3B8] mb-2">
                <Receipt className="w-6 h-6" />
              </div>
              <p className="text-[14px] font-semibold text-[#0F172A]">Zero Transactions</p>
              <p className="text-[12px] text-[#64748B] mt-0.5 max-w-xs mx-auto">
                No entries yet. Tap <strong>+ Expense</strong> or <strong>⬇ Income</strong> to record your first student transaction.
              </p>
            </div>
          ) : (
            filteredTransactions.map((tx) => {
              const wallet = wallets.find((w) => w.id === tx.walletId);
              return (
                <TransactionItem
                  key={tx.id}
                  transaction={tx}
                  walletName={wallet?.name.split('(')[0].trim()}
                  onClick={(clicked) => setSelectedTx(clicked)}
                />
              );
            })
          )}
        </div>
      </div>

      {/* Transaction Detail Modal */}
      {selectedTx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white w-full max-w-sm rounded-[20px] shadow-sheet-level-3 border border-[#E2E8F0] p-6 text-center">
            <div className="flex justify-between items-center mb-2">
              {selectedTx.isDuplicate ? (
                <span className="text-[11px] font-bold text-[#D97706] bg-[#FFFBEB] border border-[#D97706]/30 px-2 py-0.5 rounded-full flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  <span>Flagged Duplicate</span>
                </span>
              ) : (
                <span className="text-[11px] font-medium text-[#64748B] capitalize">
                  {selectedTx.type} Record
                </span>
              )}

              <button
                onClick={() => setSelectedTx(null)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#64748B] hover:text-[#0F172A]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <h4 className="text-[16px] font-bold text-[#0F172A] mt-2 mb-1">
              {selectedTx.title}
            </h4>

            <div className="tabular-nums text-[28px] font-bold text-[#0D5C63] mb-4">
              ₹{formatIndianNumber(selectedTx.amount)}
            </div>

            <div className="bg-[#F8FAFC] rounded-[12px] p-3 text-left space-y-2 text-[12px] mb-4 border border-[#E2E8F0]">
              <div className="flex justify-between">
                <span className="text-[#64748B]">Account</span>
                <span className="font-semibold text-[#0F172A]">
                  {wallets.find((w) => w.id === selectedTx.walletId)?.name || 'Wallet'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Category</span>
                <span className="font-semibold text-[#0F172A] capitalize">
                  {selectedTx.category}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Accounting Type</span>
                <span className="font-semibold text-[#0F172A] capitalize">
                  {selectedTx.type === 'transfer'
                    ? 'Internal Transfer (Neutral)'
                    : selectedTx.type === 'refund'
                    ? 'Split Refund (Non-Income)'
                    : selectedTx.type}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Date & Time</span>
                <span className="font-semibold text-[#0F172A]">
                  {selectedTx.time} · {new Date(selectedTx.date).toLocaleDateString('en-IN')}
                </span>
              </div>
              {selectedTx.note && (
                <div className="pt-2 border-t border-[#E2E8F0]">
                  <span className="text-[#64748B] block mb-0.5">Note</span>
                  <p className="text-[#0F172A] italic">{selectedTx.note}</p>
                </div>
              )}
            </div>

            <button
              onClick={() => setSelectedTx(null)}
              className="w-full h-[44px] rounded-[12px] bg-[#0D5C63] hover:bg-[#094045] text-white text-[13px] font-semibold transition-colors cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
