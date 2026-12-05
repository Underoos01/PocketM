import React from 'react';
import { Transaction } from '../types';
import { formatIndianNumber, formatRelativeDate } from '../utils/formatters';
import {
  UtensilsCrossed,
  BookOpen,
  BusFront,
  Coffee,
  Laptop,
  GraduationCap,
  Sparkles,
  ArrowDownLeft,
  ArrowUpRight,
  RefreshCcw,
  AlertCircle,
  IndianRupee,
} from 'lucide-react';

interface TransactionItemProps {
  transaction: Transaction;
  walletName?: string;
  onClick?: (transaction: Transaction) => void;
}

export const TransactionItem: React.FC<TransactionItemProps> = ({
  transaction,
  walletName,
  onClick,
}) => {
  const getCategoryIcon = () => {
    switch (transaction.category) {
      case 'canteen':
        return <UtensilsCrossed className="w-5 h-5 text-[#0D5C63]" />;
      case 'study':
        return <BookOpen className="w-5 h-5 text-[#0D5C63]" />;
      case 'commute':
        return <BusFront className="w-5 h-5 text-[#0D5C63]" />;
      case 'hangouts':
        return <Coffee className="w-5 h-5 text-[#D97706]" />;
      case 'tech':
        return <Laptop className="w-5 h-5 text-[#0D5C63]" />;
      case 'college_fees':
      case 'scholarship':
        return <GraduationCap className="w-5 h-5 text-[#10B981]" />;
      case 'pocket_money':
        return <IndianRupee className="w-5 h-5 text-[#10B981]" />;
      default:
        return <Sparkles className="w-5 h-5 text-[#0D5C63]" />;
    }
  };

  // Semantic styles based on transaction type from design specification
  const getLeadingBadge = () => {
    switch (transaction.type) {
      case 'income':
        return (
          <div className="w-10 h-10 rounded-[12px] bg-[#ECFDF5] flex items-center justify-center shrink-0">
            <ArrowDownLeft className="w-5 h-5 text-[#10B981]" />
          </div>
        );
      case 'refund':
        return (
          <div className="w-10 h-10 rounded-[12px] bg-[#F5F3FF] flex items-center justify-center shrink-0">
            <RefreshCcw className="w-5 h-5 text-[#8B5CF6]" />
          </div>
        );
      case 'transfer':
        return (
          <div className="w-10 h-10 rounded-[12px] bg-[#F1F5F9] flex items-center justify-center shrink-0">
            <ArrowUpRight className="w-5 h-5 text-[#64748B]" />
          </div>
        );
      case 'expense':
      default:
        return (
          <div className="w-10 h-10 rounded-[12px] bg-[#FEF2F2] flex items-center justify-center shrink-0">
            {getCategoryIcon()}
          </div>
        );
    }
  };

  const isIncome = transaction.type === 'income';
  const isRefund = transaction.type === 'refund';
  const isTransfer = transaction.type === 'transfer';

  return (
    <div
      onClick={() => onClick?.(transaction)}
      className="h-[64px] px-4 py-3 flex items-center justify-between border-b border-[#E2E8F0]/70 hover:bg-[#F8FAFC] transition-colors cursor-pointer group"
    >
      {/* Leading element: 40x40px radius 12px tinted icon */}
      <div className="flex items-center gap-3 min-w-0 pr-2">
        {getLeadingBadge()}

        {/* Center: Title over date/time */}
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <p className="text-[14px] font-semibold text-[#0F172A] truncate leading-tight group-hover:text-[#0D5C63] transition-colors">
              {transaction.title}
            </p>
            {transaction.isDuplicate && (
              <span className="text-[10px] font-bold text-[#D97706] bg-[#FFFBEB] border border-[#D97706]/30 px-1.5 py-0.2 rounded-full shrink-0 flex items-center gap-0.5">
                <AlertCircle className="w-2.5 h-2.5" />
                <span>Duplicate</span>
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5 text-[12px] text-[#64748B] mt-0.5 leading-none">
            <span>{formatRelativeDate(transaction.date)}</span>
            <span aria-hidden="true">·</span>
            <span>{transaction.time}</span>
            {walletName && (
              <>
                <span aria-hidden="true">·</span>
                <span className="truncate max-w-[100px]">{walletName}</span>
              </>
            )}
            {isTransfer && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#64748B] font-medium">Transfer</span>
              </>
            )}
            {isRefund && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#8B5CF6] font-medium">Refund</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Trailing: Tabular figure amount preceded by + or - */}
      <div className="text-right shrink-0">
        <span
          className={`tabular-nums text-[16px] font-bold tracking-[-0.01em] ${
            isIncome
              ? 'text-[#10B981]'
              : isRefund
              ? 'text-[#8B5CF6]'
              : isTransfer
              ? 'text-[#64748B]'
              : 'text-[#0F172A]'
          }`}
        >
          {isIncome || isRefund ? '+' : isTransfer ? '⇄ ' : '-'}
          <span className="font-medium mr-0.5">₹</span>
          {formatIndianNumber(transaction.amount)}
        </span>
      </div>
    </div>
  );
};
