import React, { useState } from 'react';
import { BudgetCategory } from '../types';
import { formatIndianNumber } from '../utils/formatters';
import { renderCategoryIcon } from '../utils/categoryIcons';
import {
  PieChart,
  AlertTriangle,
  Edit2,
  Check,
  Plus,
  Sliders,
} from 'lucide-react';

interface BudgetsViewProps {
  categories: BudgetCategory[];
  onUpdateCategory: (key: string, newAllocated: number) => void;
  onOpenAddExpense: () => void;
  onOpenCategoryManager?: () => void;
}

export const BudgetsView: React.FC<BudgetsViewProps> = ({
  categories,
  onUpdateCategory,
  onOpenAddExpense,
  onOpenCategoryManager,
}) => {
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [tempAllocated, setTempAllocated] = useState<string>('');

  const totalAllocated = categories.reduce((sum, c) => sum + c.allocated, 0);
  const totalSpent = categories.reduce((sum, c) => sum + c.spent, 0);
  const totalPercent =
    totalAllocated > 0 ? Math.min(100, Math.round((totalSpent / totalAllocated) * 100)) : 0;

  const startEdit = (cat: BudgetCategory) => {
    setEditingKey(cat.key);
    setTempAllocated(String(cat.allocated));
  };

  const saveEdit = (key: string) => {
    const parsed = parseInt(tempAllocated.replace(/[^0-9]/g, ''), 10) || 0;
    onUpdateCategory(key, parsed);
    setEditingKey(null);
  };

  const getCategoryIcon = (cat: BudgetCategory) => {
    return renderCategoryIcon(cat.icon, 'w-5 h-5');
  };

  return (
    <div className="space-y-4">
      {/* Overview Card */}
      <div className="rounded-[20px] p-5 bg-white border border-[#E2E8F0] shadow-card-level-1">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-[10px] bg-[#ECFDF5] flex items-center justify-center text-[#0D5C63]">
              <PieChart className="w-4 h-4 text-[#0D5C63]" />
            </div>
            <div>
              <h3 className="text-[16px] font-semibold text-[#0F172A]">
                Monthly Campus Envelopes
              </h3>
              <p className="text-[12px] text-[#64748B]">
                Pre-allocated allowances for college life
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onOpenCategoryManager && (
              <button
                onClick={onOpenCategoryManager}
                className="h-[36px] px-3 rounded-full text-[12px] font-semibold bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#CBD5E1] text-[#475569] flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
              >
                <Sliders className="w-3.5 h-3.5 text-[#0D5C63]" />
                <span>Manage Categories</span>
              </button>
            )}

            <button
              onClick={onOpenAddExpense}
              className="h-[36px] px-3.5 rounded-full text-[12px] font-semibold bg-[#0D5C63] hover:bg-[#094045] text-white flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Spend</span>
            </button>
          </div>
        </div>

        {/* Global Progress Bar */}
        <div className="mt-4">
          <div className="flex justify-between items-baseline mb-1.5 text-[13px]">
            <span className="font-semibold text-[#0F172A]">
              Overall Month Spend: {totalPercent}%
            </span>
            <span className="tabular-nums text-[#64748B]">
              <strong className="text-[#0D5C63]">₹{formatIndianNumber(totalSpent)}</strong> of{' '}
              ₹{formatIndianNumber(totalAllocated)}
            </span>
          </div>

          {/* Linear budget bar matching spec: switches to #EF4444 if allocation exceeds 90% */}
          <div className="w-full h-[8px] bg-[#E2E8F0] rounded-[4px] overflow-hidden">
            <div
              className={`h-full rounded-[4px] transition-all duration-500 ${
                totalPercent >= 90 ? 'bg-[#EF4444]' : 'bg-[#0D5C63]'
              }`}
              style={{ width: `${totalPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Category Cards Deck */}
      <div className="space-y-3">
        {categories.map((cat) => {
          const percent =
            cat.allocated > 0 ? Math.round((cat.spent / cat.allocated) * 100) : 0;
          const isOver90 = percent >= 90;
          const remaining = Math.max(0, cat.allocated - cat.spent);

          return (
            <div
              key={cat.key}
              className="rounded-[20px] p-4.5 bg-white border border-[#E2E8F0] shadow-card-level-1 hover:border-[#CBD5E1] transition-all"
            >
              <div className="flex items-start justify-between gap-3 mb-2.5">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-[12px] flex items-center justify-center shrink-0 ${
                      isOver90 ? 'bg-[#FEF2F2]' : 'bg-[#ECFDF5]'
                    }`}
                    style={{ color: cat.color }}
                  >
                    {getCategoryIcon(cat)}
                  </div>

                  <div>
                    <h4 className="text-[14px] font-semibold text-[#0F172A] leading-tight">
                      {cat.name}
                    </h4>
                    <span className="text-[12px] text-[#64748B]">
                      Remaining: ₹{formatIndianNumber(remaining)}
                    </span>
                  </div>
                </div>

                {/* Status Badges strictly from spec */}
                <div className="flex items-center gap-2">
                  {isOver90 ? (
                    <span className="h-[26px] px-2.5 rounded-full text-[11px] font-semibold bg-[#FFFBEB] border border-[#D97706]/20 text-[#D97706] flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" />
                      <span>{percent}% Used</span>
                    </span>
                  ) : (
                    <span className="h-[26px] px-2.5 rounded-full text-[11px] font-semibold bg-[#ECFDF5] border border-[#10B981]/20 text-[#10B981]">
                      {percent}% Used
                    </span>
                  )}
                </div>
              </div>

              {/* Linear Budget Bar: Height 8px, track #E2E8F0, radius 4px */}
              <div className="w-full h-[8px] bg-[#E2E8F0] rounded-[4px] overflow-hidden my-2.5">
                <div
                  className={`h-full rounded-[4px] transition-all duration-500 ${
                    isOver90 ? 'bg-[#EF4444]' : 'bg-[#0D5C63]'
                  }`}
                  style={{ width: `${Math.min(100, percent)}%` }}
                />
              </div>

              {/* Bottom values and inline edit */}
              <div className="flex items-center justify-between text-[12px] pt-1">
                <span className="tabular-nums text-[#64748B]">
                  Spent: <strong className="text-[#0F172A]">₹{formatIndianNumber(cat.spent)}</strong>
                </span>

                {editingKey === cat.key ? (
                  <div className="flex items-center gap-1.5">
                    <span className="text-[#475569]">₹</span>
                    <input
                      type="text"
                      autoFocus
                      value={tempAllocated}
                      onChange={(e) => setTempAllocated(e.target.value.replace(/[^0-9]/g, ''))}
                      className="w-20 h-[30px] px-2 text-[12px] font-bold text-[#0F172A] border border-[#0D5C63] rounded-[6px] focus:outline-none"
                    />
                    <button
                      onClick={() => saveEdit(cat.key)}
                      className="w-7 h-7 rounded-[6px] bg-[#0D5C63] text-white flex items-center justify-center hover:bg-[#094045]"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => startEdit(cat)}
                    className="flex items-center gap-1 text-[#0D5C63] hover:text-[#094045] font-semibold cursor-pointer"
                    title="Edit allocation"
                  >
                    <span>Cap: ₹{formatIndianNumber(cat.allocated)}</span>
                    <Edit2 className="w-3 h-3 ml-0.5 opacity-70" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
