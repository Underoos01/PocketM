import React, { useState } from 'react';
import { formatIndianNumber, getDaysLeftInMonth } from '../../utils/formatters';
import { Sliders, TrendingDown, Calendar, AlertCircle, Sparkles } from 'lucide-react';

interface DailyBurnSimulatorProps {
  totalLiquidBalance: number;
  pendingDuesTotal: number;
}

export const DailyBurnSimulator: React.FC<DailyBurnSimulatorProps> = ({
  totalLiquidBalance,
  pendingDuesTotal,
}) => {
  const daysLeft = getDaysLeftInMonth();
  const safeCapital = Math.max(0, totalLiquidBalance - pendingDuesTotal);
  const baselineDaily = Math.floor(safeCapital / daysLeft);

  const [simulatedSplurge, setSimulatedSplurge] = useState<number>(800);

  const simulatedRemaining = Math.max(0, safeCapital - simulatedSplurge);
  const simulatedDaily = Math.floor(simulatedRemaining / daysLeft);
  const dailyDifference = baselineDaily - simulatedDaily;

  return (
    <div className="rounded-[20px] p-5 bg-white border border-[#E2E8F0] shadow-card-level-1 space-y-4">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-[10px] bg-[#ECFDF5] flex items-center justify-center text-[#0D5C63]">
          <Sliders className="w-4 h-4" />
        </div>
        <div>
          <h3 className="text-[16px] font-semibold text-[#0F172A]">
            Student "What-If" Spending Simulator
          </h3>
          <p className="text-[12px] text-[#64748B]">
            Simulate party nights, festival trips, or gadget buys on your daily runway
          </p>
        </div>
      </div>

      {/* Interactive Slider */}
      <div className="p-4 rounded-[16px] bg-[#F8FAFC] border border-[#E2E8F0] space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[12px] font-semibold text-[#475569]">
            Simulated Discretionary Splurge
          </span>
          <span className="tabular-nums text-[18px] font-bold text-[#0D5C63]">
            ₹{formatIndianNumber(simulatedSplurge)}
          </span>
        </div>

        <input
          type="range"
          min="0"
          max={Math.max(5000, safeCapital)}
          step="50"
          value={simulatedSplurge}
          onChange={(e) => setSimulatedSplurge(parseInt(e.target.value, 10))}
          className="w-full accent-[#0D5C63] cursor-pointer"
        />

        {/* Quick presets */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {[
            { label: 'Weekend Pizza Treat (₹350)', val: 350 },
            { label: 'Weekend Clubbing (₹1,200)', val: 1200 },
            { label: 'Concert Passes (₹2,500)', val: 2500 },
            { label: 'Zero Out', val: 0 },
          ].map((preset) => (
            <button
              type="button"
              key={preset.label}
              onClick={() => setSimulatedSplurge(preset.val)}
              className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-white border border-[#CBD5E1] text-[#475569] hover:border-[#0D5C63] hover:text-[#0D5C63] transition-colors"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Comparative Simulation Grid */}
      <div className="grid grid-cols-2 gap-3 text-center">
        <div className="p-3.5 rounded-[14px] bg-[#F1F5F9] border border-[#E2E8F0]">
          <span className="text-[11px] font-medium text-[#64748B] uppercase tracking-wider block mb-1">
            Standard Daily Allowance
          </span>
          <div className="tabular-nums text-[20px] font-bold text-[#0F172A]">
            ₹{formatIndianNumber(baselineDaily)}
            <span className="text-[12px] text-[#64748B] font-normal">/day</span>
          </div>
          <span className="text-[11px] text-[#64748B] block mt-0.5">
            With ₹{formatIndianNumber(safeCapital)} remaining
          </span>
        </div>

        <div className="p-3.5 rounded-[14px] bg-[#ECFDF5] border border-[#10B981]/20">
          <span className="text-[11px] font-medium text-[#0D5C63] uppercase tracking-wider block mb-1">
            Adjusted Daily Allowance
          </span>
          <div className="tabular-nums text-[20px] font-bold text-[#0D5C63]">
            ₹{formatIndianNumber(simulatedDaily)}
            <span className="text-[12px] text-[#0D5C63]/70 font-normal">/day</span>
          </div>
          <span className="text-[11px] text-[#EF4444] font-semibold block mt-0.5">
            -₹{formatIndianNumber(dailyDifference)}/day impact
          </span>
        </div>
      </div>

      {/* Practical takeaway */}
      <div className="p-3.5 rounded-[12px] bg-[#FFFBEB] border border-[#D97706]/20 flex items-start gap-2.5">
        <AlertCircle className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
        <p className="text-[12px] text-[#78350F] leading-relaxed">
          {simulatedSplurge === 0 ? (
            <span>You are currently in baseline mode. Adding a splurge will recalculate your daily burn instantly.</span>
          ) : simulatedDaily >= 200 ? (
            <span>
              Spending ₹{formatIndianNumber(simulatedSplurge)} will reduce your daily allowance by{' '}
              <strong>₹{dailyDifference}/day</strong>, but you still have a comfortable buffer of{' '}
              <strong>₹{simulatedDaily}/day</strong> for meals & chai.
            </span>
          ) : (
            <span>
              ⚠️ <strong>Tight Squeeze:</strong> This leaves only{' '}
              <strong>₹{simulatedDaily}/day</strong> for the remaining {daysLeft} days. Canteen meals may
              require borrowing from friends or postponing the splurge to next month.
            </span>
          )}
        </p>
      </div>
    </div>
  );
};
