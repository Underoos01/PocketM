import React, { useState } from 'react';
import { formatIndianNumber, getDaysLeftInMonth } from '../../utils/formatters';
import {
  ShieldAlert,
  Sparkles,
  AlertTriangle,
  XCircle,
  CheckCircle2,
  ArrowRight,
  HelpCircle,
} from 'lucide-react';

interface AffordabilityToolProps {
  totalLiquidBalance: number;
  pendingDuesTotal: number;
  onLogPurchaseAsExpense?: (title: string, amount: number) => void;
}

export const AffordabilityTool: React.FC<AffordabilityToolProps> = ({
  totalLiquidBalance,
  pendingDuesTotal,
  onLogPurchaseAsExpense,
}) => {
  const [itemName, setItemName] = useState('Sony Noise Cancelling Headphones');
  const [itemPrice, setItemPrice] = useState('3499');
  const [urgency, setUrgency] = useState<'need' | 'want' | 'impulse'>('want');

  const daysLeft = getDaysLeftInMonth();
  const discretionaryCapital = Math.max(0, totalLiquidBalance - pendingDuesTotal);
  const currentDailySafe = Math.floor(discretionaryCapital / daysLeft);

  const parsedPrice = parseInt(itemPrice.replace(/[^0-9]/g, ''), 10) || 0;
  const capitalAfterPurchase = Math.max(0, discretionaryCapital - parsedPrice);
  const newDailySafe = Math.floor(capitalAfterPurchase / daysLeft);

  // Verdict calculation
  const percentageOfDiscretionary =
    discretionaryCapital > 0 ? (parsedPrice / discretionaryCapital) * 100 : 100;

  let verdict: {
    status: 'safe' | 'caution' | 'danger';
    title: string;
    description: string;
    color: string;
    bgColor: string;
    badgeBg: string;
  };

  if (parsedPrice > discretionaryCapital) {
    verdict = {
      status: 'danger',
      title: 'Deficit Risk — Avoid Right Now',
      description: `This purchase exceeds your remaining monthly allowance by ₹${formatIndianNumber(
        parsedPrice - discretionaryCapital
      )}. It threatens essential college dues & canteen budget.`,
      color: '#EF4444',
      bgColor: '#FEF2F2',
      badgeBg: '#FEE2E2',
    };
  } else if (newDailySafe < 150) {
    verdict = {
      status: 'danger',
      title: 'Extreme Austerity Alert',
      description: `Buying this will throttle your daily living budget down to just ₹${newDailySafe}/day for ${daysLeft} days. Basic food & travel in college will become very stressful.`,
      color: '#EF4444',
      bgColor: '#FEF2F2',
      badgeBg: '#FEE2E2',
    };
  } else if (percentageOfDiscretionary > 35) {
    verdict = {
      status: 'caution',
      title: 'Prudent Caution Advised',
      description: `This item takes ${Math.round(
        percentageOfDiscretionary
      )}% of your discretionary funds. Drops daily spend from ₹${currentDailySafe} to ₹${newDailySafe}/day. Wait 48 hours to eliminate impulse.`,
      color: '#D97706',
      bgColor: '#FFFBEB',
      badgeBg: '#FEF3C7',
    };
  } else {
    verdict = {
      status: 'safe',
      title: 'Comfortably Affordable',
      description: `Fits neatly within your monthly buffer. You still maintain a healthy ₹${newDailySafe}/day safe spend for the remaining ${daysLeft} days.`,
      color: '#10B981',
      bgColor: '#ECFDF5',
      badgeBg: '#D1FAE5',
    };
  }

  return (
    <div className="space-y-4">
      {/* Container */}
      <div className="rounded-[20px] p-5 bg-white border border-[#E2E8F0] shadow-card-level-1">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-8 h-8 rounded-[10px] bg-[#ECFDF5] flex items-center justify-center text-[#0D5C63]">
            <ShieldAlert className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-[16px] font-semibold text-[#0F172A]">
              "Can I Afford This?" Impulse Guard
            </h3>
            <p className="text-[12px] text-[#64748B]">
              Simulate purchase impact on your month-end campus survival
            </p>
          </div>
        </div>

        {/* Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
          <div>
            <label className="block text-[12px] font-semibold text-[#475569] mb-1">
              Item or Plan
            </label>
            <input
              type="text"
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
              placeholder="e.g. Concert Ticket, Sneakers, Headset"
              className="w-full h-[46px] px-3.5 rounded-[12px] border border-[#CBD5E1] text-[13px] text-[#0F172A] focus:outline-none focus:border-[#0D5C63]"
            />
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-[#475569] mb-1">
              Price
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[18px] font-medium text-[#475569]">
                ₹
              </span>
              <input
                type="text"
                value={itemPrice}
                onChange={(e) => setItemPrice(e.target.value.replace(/[^0-9]/g, ''))}
                className="w-full h-[46px] pl-8 pr-4 rounded-[12px] border border-[#CBD5E1] text-[18px] font-bold text-[#0F172A] tabular-nums focus:outline-none focus:border-[#0D5C63]"
              />
            </div>
          </div>
        </div>

        {/* Urgency selector */}
        <div className="mt-3">
          <label className="block text-[12px] font-semibold text-[#475569] mb-1">
            Student Purchase Priority
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'need', label: 'Essential Need', desc: 'Books / Medical' },
              { id: 'want', label: 'Planned Want', desc: 'Gadget / Social' },
              { id: 'impulse', label: 'Spur of Moment', desc: 'Sale / Craving' },
            ].map((u) => (
              <button
                type="button"
                key={u.id}
                onClick={() => setUrgency(u.id as any)}
                className={`p-2 rounded-[12px] border text-left transition-all ${
                  urgency === u.id
                    ? 'border-[#0D5C63] bg-[#ECFDF5]/50 ring-1 ring-[#0D5C63]'
                    : 'border-[#E2E8F0] hover:border-[#CBD5E1]'
                }`}
              >
                <span className="text-[12px] font-semibold text-[#0F172A] block">
                  {u.label}
                </span>
                <span className="text-[10px] text-[#64748B] block mt-0.5">
                  {u.desc}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Dynamic Impact Result Box */}
        <div
          className="rounded-[16px] p-4 mt-5 border transition-all"
          style={{ backgroundColor: verdict.bgColor, borderColor: `${verdict.color}40` }}
        >
          <div className="flex items-center gap-2 mb-2">
            {verdict.status === 'safe' && (
              <CheckCircle2 className="w-5 h-5 text-[#10B981]" />
            )}
            {verdict.status === 'caution' && (
              <AlertTriangle className="w-5 h-5 text-[#D97706]" />
            )}
            {verdict.status === 'danger' && (
              <XCircle className="w-5 h-5 text-[#EF4444]" />
            )}

            <h4
              className="text-[15px] font-bold tracking-tight"
              style={{ color: verdict.color }}
            >
              {verdict.title}
            </h4>
          </div>

          <p className="text-[13px] text-[#334155] leading-relaxed mb-3">
            {verdict.description}
          </p>

          {/* Metric Comparison */}
          <div className="grid grid-cols-2 gap-3 pt-3 border-t border-black/5 text-[12px]">
            <div>
              <span className="text-[#64748B] block">Current Safe Daily Burn</span>
              <span className="tabular-nums font-bold text-[16px] text-[#0D5C63]">
                ₹{formatIndianNumber(currentDailySafe)}/day
              </span>
            </div>
            <div>
              <span className="text-[#64748B] block">After Purchase Burn</span>
              <span
                className={`tabular-nums font-bold text-[16px] ${
                  newDailySafe < 150 ? 'text-[#EF4444]' : 'text-[#0F172A]'
                }`}
              >
                ₹{formatIndianNumber(newDailySafe)}/day
              </span>
            </div>
          </div>
        </div>

        {/* Decision Recommendations */}
        <div className="mt-4 flex flex-wrap gap-2">
          {onLogPurchaseAsExpense && (
            <button
              onClick={() => onLogPurchaseAsExpense(itemName, parsedPrice)}
              className="h-[44px] px-4 rounded-[12px] bg-[#0D5C63] hover:bg-[#094045] text-white text-[13px] font-semibold flex items-center gap-1.5 transition-all shadow-xs"
            >
              <span>Record as Expense</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}

          <div className="text-[12px] text-[#64748B] flex items-center gap-1.5 ml-auto self-center">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Rule of thumb: 48-hour cooling delay saves ₹2,800/mo</span>
          </div>
        </div>
      </div>
    </div>
  );
};
