import React from 'react';
import { formatIndianNumber, getDaysLeftInMonth } from '../utils/formatters';
import { Flame, Calendar, Sparkles, AlertCircle, ArrowUpRight } from 'lucide-react';

interface DailyBurnCardProps {
  totalLiquidBalance: number;
  todaySpent: number;
  pendingDuesTotal: number;
  onOpenSimulator: () => void;
}

export const DailyBurnCard: React.FC<DailyBurnCardProps> = ({
  totalLiquidBalance,
  todaySpent,
  pendingDuesTotal,
  onOpenSimulator,
}) => {
  const daysLeft = getDaysLeftInMonth();
  const safeWorkingCapital = Math.max(0, totalLiquidBalance - pendingDuesTotal);
  const dailyAllowance = Math.max(0, Math.floor(safeWorkingCapital / daysLeft));

  const percentBurnedToday =
    dailyAllowance > 0 ? Math.min(100, Math.round((todaySpent / dailyAllowance) * 100)) : 0;

  const isOverBurn = todaySpent > dailyAllowance;

  return (
    <div className="rounded-[20px] p-5 bg-white border border-[#E2E8F0] shadow-card-level-1 relative overflow-hidden">
      {/* Top Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-[10px] bg-[#ECFDF5] flex items-center justify-center text-[#0D5C63]">
            <Flame className="w-4 h-4 text-[#0D5C63]" />
          </div>
          <div>
            <h3 className="text-[14px] font-semibold text-[#0F172A] leading-tight">
              Daily Safe-Spend Allowance
            </h3>
            <p className="text-[12px] text-[#64748B]">
              Calibrated for {daysLeft} days remaining this month
            </p>
          </div>
        </div>

        {/* Burn status pill from spec */}
        {isOverBurn ? (
          <span className="h-[26px] px-2.5 rounded-full text-[11px] font-semibold bg-[#FFFBEB] border border-[#D97706]/20 text-[#D97706] flex items-center gap-1">
            <AlertCircle className="w-3 h-3" />
            <span>Over limit</span>
          </span>
        ) : (
          <span className="h-[26px] px-2.5 rounded-full text-[11px] font-semibold bg-[#ECFDF5] border border-[#10B981]/20 text-[#10B981] flex items-center gap-1">
            <Sparkles className="w-3 h-3" />
            <span>On track</span>
          </span>
        )}
      </div>

      {/* Main Metric Row */}
      <div className="flex items-end justify-between my-2">
        <div>
          <span className="text-[11px] font-medium text-[#64748B] uppercase tracking-wider block mb-0.5">
            Safe Daily Burn
          </span>
          <div className="tabular-nums text-[24px] font-bold text-[#0D5C63] leading-none flex items-baseline">
            <span className="text-[18px] font-medium mr-0.5 text-[#0D5C63]/80">₹</span>
            {formatIndianNumber(dailyAllowance)}
            <span className="text-[13px] font-medium text-[#64748B] ml-1">/ day</span>
          </div>
        </div>

        <div className="text-right">
          <span className="text-[11px] font-medium text-[#64748B] uppercase tracking-wider block mb-0.5">
            Spent Today
          </span>
          <div className="tabular-nums text-[16px] font-semibold text-[#0F172A] leading-none">
            ₹{formatIndianNumber(todaySpent)}
          </div>
        </div>
      </div>

      {/* Linear Budget Bar strictly per spec:
          Height 8px, track color #E2E8F0, border radius 4px.
          Active bar filled with #0D5C63 (or switches to #EF4444 if allocation exceeds 90%) */}
      <div className="mt-3 mb-2">
        <div className="w-full h-[8px] bg-[#E2E8F0] rounded-[4px] overflow-hidden">
          <div
            className={`h-full rounded-[4px] transition-all duration-500 ${
              percentBurnedToday >= 90 ? 'bg-[#EF4444]' : 'bg-[#0D5C63]'
            }`}
            style={{ width: `${Math.min(100, percentBurnedToday)}%` }}
          />
        </div>
      </div>

      {/* Micro Info & Simulator Link */}
      <div className="flex items-center justify-between text-[12px] text-[#64748B] pt-1">
        <span>
          {percentBurnedToday}% consumed today
        </span>
        <button
          onClick={onOpenSimulator}
          className="text-[#0D5C63] font-semibold flex items-center gap-1 hover:underline"
        >
          <span>What-if simulator</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
