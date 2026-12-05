import React, { useState, useMemo } from 'react';
import { Transaction, TransactionType, CategoryKey, Wallet, BudgetCategory } from '../types';
import { formatIndianNumber } from '../utils/formatters';
import { detectDuplicateTransaction } from '../lib/services/imports';
import {
  X,
  Plus,
  UtensilsCrossed,
  BookOpen,
  BusFront,
  Coffee,
  Laptop,
  GraduationCap,
  IndianRupee,
  Sparkles,
  AlertTriangle,
} from 'lucide-react';

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  wallets: Wallet[];
  existingTransactions?: Transaction[];
  onAddTransaction: (tx: Omit<Transaction, 'id'>) => void;
  defaultType?: TransactionType;
  availableCategories?: BudgetCategory[];
}

export const TransactionModal: React.FC<TransactionModalProps> = ({
  isOpen,
  onClose,
  wallets,
  existingTransactions = [],
  onAddTransaction,
  defaultType = 'expense',
  availableCategories = [],
}) => {
  if (!isOpen) return null;

  const [type, setType] = useState<TransactionType>(defaultType);
  const [amount, setAmount] = useState<string>('');
  const [title, setTitle] = useState<string>('');
  const [category, setCategory] = useState<CategoryKey>(
    availableCategories[0]?.key || 'canteen'
  );
  const [walletId, setWalletId] = useState<string>(wallets[0]?.id || 'w-1');
  const [note, setNote] = useState<string>('');

  const QUICK_AMOUNTS = [20, 40, 60, 100, 250, 500, 1000];

  const handleQuickAdd = (amt: number) => {
    const current = parseInt(amount || '0', 10);
    setAmount(String(current + amt));
  };

  // Merge availableCategories from props with default list
  const categoryOptions = useMemo(() => {
    if (availableCategories && availableCategories.length > 0) {
      return availableCategories.map((c) => ({
        key: c.key,
        label: c.name,
        color: c.color,
      }));
    }
    return [
      { key: 'canteen', label: 'Canteen & Snacks', color: '#0D5C63' },
      { key: 'commute', label: 'Metro & Auto', color: '#D97706' },
      { key: 'study', label: 'Books & Xerox', color: '#10B981' },
      { key: 'hangouts', label: 'Cafe & Outings', color: '#EF4444' },
      { key: 'tech', label: 'Tech & Subs', color: '#8B5CF6' },
      { key: 'college_fees', label: 'Fees & Forms', color: '#0284C7' },
      { key: 'pocket_money', label: 'Pocket Allowance', color: '#14B8A6' },
      { key: 'scholarship', label: 'Stipend / Award', color: '#6366F1' },
    ];
  }, [availableCategories]);

  // Live duplicate detection (Requirement 6: duplicates are flagged and never silently discarded)
  const potentialDuplicate = useMemo(() => {
    const parsedAmount = parseInt(amount.replace(/[^0-9]/g, ''), 10) || 0;
    if (parsedAmount <= 0) return null;

    const candidateTitle =
      title.trim() ||
      (type === 'income'
        ? 'Allowance'
        : type === 'refund'
        ? 'Split Refund'
        : categoryOptions.find((c) => c.key === category)?.label || 'Spend');

    return detectDuplicateTransaction(
      {
        title: candidateTitle,
        amount: parsedAmount,
        walletId,
        category,
        type,
      },
      existingTransactions
    );
  }, [amount, title, walletId, category, type, existingTransactions, categoryOptions]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseInt(amount.replace(/[^0-9]/g, ''), 10);
    if (!parsedAmount || parsedAmount <= 0) return;

    const defaultTitle =
      title.trim() ||
      (type === 'income'
        ? 'Allowance Inflow'
        : type === 'refund'
        ? 'Split Settled'
        : categoryOptions.find((c) => c.key === category)?.label || 'Campus Spend');

    const now = new Date();
    const time = now.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true });

    onAddTransaction({
      title: defaultTitle,
      amount: parsedAmount,
      type,
      category,
      walletId,
      date: now.toISOString(),
      time,
      note: note.trim() || undefined,
      isDuplicate: !!potentialDuplicate, // Flagged duplicate, never silently discarded
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white w-full sm:max-w-md rounded-t-[28px] sm:rounded-[20px] shadow-sheet-level-3 border border-[#E2E8F0] overflow-hidden max-h-[92vh] flex flex-col">
        {/* Mobile Drag Handle */}
        <div className="sm:hidden w-12 h-1.5 bg-[#CBD5E1] rounded-full mx-auto my-3 shrink-0" />

        {/* Modal Header */}
        <div className="px-6 py-3 flex items-center justify-between border-b border-[#E2E8F0] shrink-0">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setType('expense')}
              className={`px-3 py-1.5 rounded-full text-[13px] font-semibold transition-all ${
                type === 'expense'
                  ? 'bg-[#FEF2F2] text-[#EF4444] border border-[#EF4444]/20'
                  : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              Expense
            </button>
            <button
              type="button"
              onClick={() => setType('income')}
              className={`px-3 py-1.5 rounded-full text-[13px] font-semibold transition-all ${
                type === 'income'
                  ? 'bg-[#ECFDF5] text-[#10B981] border border-[#10B981]/20'
                  : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              Income / Inflow
            </button>
            <button
              type="button"
              onClick={() => setType('refund')}
              className={`px-3 py-1.5 rounded-full text-[13px] font-semibold transition-all ${
                type === 'refund'
                  ? 'bg-[#F5F3FF] text-[#8B5CF6] border border-[#8B5CF6]/20'
                  : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              Split Refund
            </button>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto flex-1">
          {/* Duplicate Detection Alert Banner (Never silently discard) */}
          {potentialDuplicate && (
            <div className="p-3 rounded-[12px] bg-[#FFFBEB] border border-[#D97706]/30 flex items-start gap-2.5 text-[12px] text-[#78350F]">
              <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block">Possible Duplicate Found</span>
                <span>
                  "{potentialDuplicate.title}" for ₹{potentialDuplicate.amount} was already logged in this wallet today. If you submit, it will be saved with a <strong>Duplicate Flag</strong> so your records stay accurate.
                </span>
              </div>
            </div>
          )}

          {/* Main Currency Input Field */}
          <div>
            <label className="block text-[12px] font-semibold text-[#475569] mb-1.5">
              Amount
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[24px] font-medium text-[#475569] select-none pointer-events-none">
                ₹
              </span>
              <input
                type="text"
                autoFocus
                value={amount}
                onChange={(e) => setAmount(e.target.value.replace(/[^0-9]/g, ''))}
                placeholder="0"
                className="w-full h-[54px] pl-10 pr-4 rounded-[12px] bg-white border border-[#CBD5E1] text-[26px] font-bold text-[#0F172A] tabular-nums focus:outline-none focus:border-[#0D5C63] focus:ring-3 focus:ring-[#0D5C63]/15 transition-all"
              />
            </div>

            {/* Quick Amount Chips */}
            <div className="flex items-center gap-1.5 mt-2.5 overflow-x-auto no-scrollbar">
              {QUICK_AMOUNTS.map((amt) => (
                <button
                  type="button"
                  key={amt}
                  onClick={() => handleQuickAdd(amt)}
                  className="px-2.5 py-1 rounded-full text-[12px] font-medium bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0] active:scale-95 transition-all whitespace-nowrap"
                >
                  +₹{amt}
                </button>
              ))}
            </div>
          </div>

          {/* Title / Vendor */}
          <div>
            <label className="block text-[12px] font-semibold text-[#475569] mb-1.5">
              Title or Vendor
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Canteen Thali, Metro Recharge, Question Bank"
              className="w-full h-[48px] px-3.5 rounded-[12px] bg-white border border-[#CBD5E1] text-[14px] text-[#0F172A] focus:outline-none focus:border-[#0D5C63] focus:ring-3 focus:ring-[#0D5C63]/15 transition-all"
            />
          </div>

          {/* Account / Wallet selector */}
          <div>
            <label className="block text-[12px] font-semibold text-[#475569] mb-1.5">
              Account / Wallet
            </label>
            <div className="grid grid-cols-2 gap-2">
              {wallets.map((w) => (
                <button
                  type="button"
                  key={w.id}
                  onClick={() => setWalletId(w.id)}
                  className={`p-2.5 rounded-[12px] border text-left transition-all flex flex-col justify-between ${
                    walletId === w.id
                      ? 'border-[#0D5C63] bg-[#ECFDF5]/30 ring-2 ring-[#0D5C63]/10'
                      : 'border-[#E2E8F0] hover:border-[#CBD5E1] bg-white'
                  }`}
                >
                  <span className="text-[12px] font-semibold text-[#0F172A] truncate">
                    {w.name}
                  </span>
                  <span className="text-[11px] text-[#64748B] tabular-nums mt-0.5">
                    Bal: ₹{formatIndianNumber(w.balance)}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Category Envelopes */}
          <div>
            <label className="block text-[12px] font-semibold text-[#475569] mb-1.5">
              Category
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 max-h-48 overflow-y-auto p-1">
              {categoryOptions.map((cat) => {
                const isSelected = category === cat.key;
                return (
                  <button
                    type="button"
                    key={cat.key}
                    onClick={() => setCategory(cat.key)}
                    className={`p-2 rounded-[12px] border flex items-center gap-2 text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#0D5C63] bg-[#0D5C63]/5 text-[#0D5C63] font-semibold ring-1 ring-[#0D5C63]/20'
                        : 'border-[#E2E8F0] hover:border-[#CBD5E1] text-[#475569] bg-white'
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0 shadow-2xs"
                      style={{ backgroundColor: cat.color }}
                    />
                    <span className="text-[12px] truncate">{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional Note */}
          <div>
            <label className="block text-[12px] font-semibold text-[#475569] mb-1.5">
              Note (Optional)
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Paid in cash at campus gate"
              className="w-full h-[42px] px-3.5 rounded-[12px] bg-white border border-[#CBD5E1] text-[13px] text-[#0F172A] focus:outline-none focus:border-[#0D5C63] transition-all"
            />
          </div>

          {/* Primary CTA */}
          <div className="pt-2">
            <button
              type="submit"
              className="w-full h-[52px] rounded-[14px] bg-[#0D5C63] hover:bg-[#094045] active:bg-[#094045] active:scale-[0.99] text-white text-[14px] font-semibold shadow-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Plus className="w-5 h-5" />
              <span>
                Record ₹{formatIndianNumber(parseInt(amount || '0', 10))} {type}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
