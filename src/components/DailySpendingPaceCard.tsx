import React, { useState } from 'react';
import { formatIndianNumber, getDaysLeftInMonth } from '../utils/formatters';
import {
  calculateDailySpendingPace,
  rupeesToPaise,
  paiseToRupees,
} from '../lib/services/imports';
import {
  Gauge,
  CheckCircle2,
  AlertTriangle,
  Calendar,
  Sparkles,
  ArrowUpRight,
  TrendingUp,
} from 'lucide-react';

interface DailySpendingPaceCardProps {
  totalAvailableBalance: number; // in Rupees
  todaySpent: number; // in Rupees
  daysUntilAllowance?: number;
  customDailyLimit?: number | null;
  limitMode?: 'auto' | 'custom';
  onOpenSimulator?: () => void;
  onOpenPersonalization?: () => void;
}

export const DailySpendingPaceCard: React.FC<DailySpendingPaceCardProps> = ({
  totalAvailableBalance,
  todaySpent,
  daysUntilAllowance,
  customDailyLimit,
  limitMode = 'auto',
  onOpenSimulator,
  onOpenPersonalization,
}) => {
  const daysLeft = daysUntilAllowance || getDaysLeftInMonth();

  // All math computed in strict integer paise
  const availablePaise = rupeesToPaise(Math.max(0, totalAvailableBalance));
  const todaySpentPaise = rupeesToPaise(Math.max(0, todaySpent));

  const paceResult = calculateDailySpendingPace(availablePaise, todaySpentPaise, daysLeft);

  const isCustomMode = limitMode === 'custom' && customDailyLimit !== undefined && customDailyLimit !== null && customDailyLimit > 0;
  const effectiveDailyLimitRupees = isCustomMode ? customDailyLimit : paiseToRupees(paceResult.safeDailyPaise);
  const effectiveDailyLimitPaise = rupeesToPaise(effectiveDailyLimitRupees);

  const todaySpentRupees = paiseToRupees(paceResult.todaySpentPaise);
  const remainingLimitRupees = Math.max(0, effectiveDailyLimitRupees - todaySpentRupees);

  const isOverPace = isCustomMode
    ? todaySpentRupees > effectiveDailyLimitRupees
    : !paceResult.isOnTrack;

  const paceRatio = effectiveDailyLimitRupees > 0
    ? Math.min(200, Math.round((todaySpentRupees / effectiveDailyLimitRupees) * 100))
    : todaySpentRupees > 0 ? 100 : 0;

  return (
    <div className="rounded-[20px] p-5 bg-white border border-[#E2E8F0] shadow-card-level-1 relative overflow-hidden transition-all">
      {/* Header Row */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2.5">
          <div
            className={`w-9 h-9 rounded-[12px] flex items-center justify-center ${
              isOverPace ? 'bg-[#FEF2F2] text-[#EF4444]' : 'bg-[#ECFDF5] text-[#0D5C63]'
            }`}
          >
            <Gauge className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-[15px] font-semibold text-[#0F172A] leading-tight">
              Daily Spending Pace
            </h3>
            <div className="flex items-center gap-1.5 text-[12px] text-[#64748B] mt-0.5">
              <Calendar className="w-3.5 h-3.5" />
              <span>{daysLeft} days until next allowance</span>
            </div>
          </div>
        </div>

        {/* Clear On-Track / Over-Pace State Pill */}
        {isOverPace ? (
          <span className="h-[28px] px-3 rounded-full text-[12px] font-bold bg-[#FEF2F2] border border-[#EF4444]/25 text-[#EF4444] flex items-center gap-1.5 shadow-2xs">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Over-pace</span>
          </span>
        ) : (
          <span className="h-[28px] px-3 rounded-full text-[12px] font-bold bg-[#ECFDF5] border border-[#10B981]/25 text-[#10B981] flex items-center gap-1.5 shadow-2xs">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>On track</span>
          </span>
        )}
      </div>

      {/* Main Metric Comparison */}
      <div className="grid grid-cols-2 gap-3 my-3 p-3.5 rounded-[16px] bg-[#F8FAFC] border border-[#E2E8F0]/70">
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wider block">
              {isCustomMode ? 'Daily Spending Cap' : 'Safe To Spend Daily'}
            </span>
          </div>
          <div className="tabular-nums text-[22px] font-extrabold text-[#0D5C63] leading-none flex items-baseline">
            <span className="text-[16px] font-medium mr-0.5 text-[#0D5C63]/80">₹</span>
            {formatIndianNumber(Math.floor(effectiveDailyLimitRupees))}
            <span className="text-[12px] font-normal text-[#64748B] ml-1">/ day</span>
          </div>
          <span className="text-[11px] text-[#64748B] mt-1 block">
            {isCustomMode ? 'Custom student limit' : 'Allowance pace target'}
          </span>
        </div>

        <div className="border-l border-[#E2E8F0] pl-3">
          <span className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wider block mb-1">
            Today's Spend
          </span>
          <div
            className={`tabular-nums text-[22px] font-extrabold leading-none flex items-baseline ${
              isOverPace ? 'text-[#EF4444]' : 'text-[#0F172A]'
            }`}
          >
            <span className="text-[16px] font-medium mr-0.5 opacity-80">₹</span>
            {formatIndianNumber(todaySpentRupees, 2)}
          </div>
          <span className="text-[11px] text-[#64748B] mt-1 block">
            {isOverPace ? (
              <span className="text-[#EF4444] font-medium">
                Exceeded by ₹{formatIndianNumber(todaySpentRupees - effectiveDailyLimitRupees, 2)}
              </span>
            ) : (
              <span className="text-[#10B981] font-medium">
                ₹{formatIndianNumber(remainingLimitRupees, 2)} cushion left
              </span>
            )}
          </span>
        </div>
      </div>

      {/* Linear Pace Bar (changes to coral red when > 90% or over-pace) */}
      <div className="mt-2 mb-1.5">
        <div className="w-full h-[8px] bg-[#E2E8F0] rounded-[4px] overflow-hidden">
          <div
            className={`h-full rounded-[4px] transition-all duration-500 ${
              isOverPace || paceRatio >= 90 ? 'bg-[#EF4444]' : 'bg-[#0D5C63]'
            }`}
            style={{ width: `${Math.min(100, paceRatio)}%` }}
          />
        </div>
      </div>

      {/* Micro Status Summary, Personalize link, & What-If link */}
      <div className="flex items-center justify-between text-[12px] text-[#64748B] pt-1">
        <span>
          {paceRatio}% of today's limit used
        </span>

        <div className="flex items-center gap-3">
          {onOpenPersonalization && (
            <button
              onClick={onOpenPersonalization}
              className="text-[#0D5C63] font-semibold flex items-center gap-1 hover:underline cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Adjust limit</span>
            </button>
          )}

          {onOpenSimulator && (
            <button
              onClick={onOpenSimulator}
              className="text-[#64748B] font-medium flex items-center gap-1 hover:text-[#0F172A] cursor-pointer"
            >
              <span>What-if</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
