import React, { useState } from 'react';
import { SavingsGoal } from '../types';
import { formatIndianNumber } from '../utils/formatters';
import {
  Target,
  Plus,
  Flame,
  Award,
  Laptop,
  Palmtree,
  GraduationCap,
  Sparkles,
  ArrowUpRight,
  X,
  Check,
} from 'lucide-react';

interface GoalsViewProps {
  goals: SavingsGoal[];
  onAddGoal: (goal: SavingsGoal) => void;
  onDepositToGoal: (goalId: string, amount: number) => void;
}

export const GoalsView: React.FC<GoalsViewProps> = ({
  goals,
  onAddGoal,
  onDepositToGoal,
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [depositGoalId, setDepositGoalId] = useState<string | null>(null);
  const [depositAmount, setDepositAmount] = useState('500');

  // Form states
  const [title, setTitle] = useState('');
  const [targetAmount, setTargetAmount] = useState('15000');
  const [category, setCategory] = useState('Tech');
  const [deadline, setDeadline] = useState('Dec 2026');

  const totalSaved = goals.reduce((sum, g) => sum + g.currentAmount, 0);
  const totalTarget = goals.reduce((sum, g) => sum + g.targetAmount, 0);

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedTarget = parseInt(targetAmount.replace(/[^0-9]/g, ''), 10);
    if (!parsedTarget || parsedTarget <= 0) return;

    const newGoal: SavingsGoal = {
      id: `goal-${Date.now()}`,
      title: title.trim() || 'New Student Target',
      targetAmount: parsedTarget,
      currentAmount: 0,
      deadline: deadline.trim() || '2026',
      category: category.trim() || 'General',
      streakDays: 1,
      icon: 'Target',
    };

    onAddGoal(newGoal);
    setIsAdding(false);
    setTitle('');
  };

  const handleDepositSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!depositGoalId) return;
    const parsedAmount = parseInt(depositAmount.replace(/[^0-9]/g, ''), 10);
    if (!parsedAmount || parsedAmount <= 0) return;

    onDepositToGoal(depositGoalId, parsedAmount);
    setDepositGoalId(null);
  };

  const getGoalIcon = (title: string) => {
    if (title.toLowerCase().includes('laptop') || title.toLowerCase().includes('phone')) {
      return <Laptop className="w-5 h-5 text-[#D97706]" />;
    }
    if (title.toLowerCase().includes('trip') || title.toLowerCase().includes('goa')) {
      return <Palmtree className="w-5 h-5 text-[#D97706]" />;
    }
    if (title.toLowerCase().includes('exam') || title.toLowerCase().includes('cat') || title.toLowerCase().includes('gre')) {
      return <GraduationCap className="w-5 h-5 text-[#D97706]" />;
    }
    return <Target className="w-5 h-5 text-[#D97706]" />;
  };

  return (
    <div className="space-y-4">
      {/* Top Banner Card */}
      <div className="rounded-[20px] p-5 bg-white border border-[#E2E8F0] shadow-card-level-1">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              {/* Burnished Gold Badge per spec: #D97706 */}
              <div className="w-8 h-8 rounded-[10px] bg-[#FFFBEB] flex items-center justify-center text-[#D97706]">
                <Award className="w-4 h-4" />
              </div>
              <h3 className="text-[16px] font-semibold text-[#0F172A]">
                Student Savings Stash & Dreams
              </h3>
            </div>
            <p className="text-[12px] text-[#64748B] mt-1">
              Micro-savings for hardware, batch trips, and entrance test fees
            </p>
          </div>

          <button
            onClick={() => setIsAdding(true)}
            className="h-[42px] px-4 rounded-[12px] bg-[#0D5C63] hover:bg-[#094045] text-white text-[13px] font-semibold flex items-center justify-center gap-1.5 transition-all shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Goal</span>
          </button>
        </div>

        {/* Global Progress Bar */}
        <div className="mt-4 pt-3 border-t border-[#E2E8F0]">
          <div className="flex justify-between items-baseline mb-1.5 text-[13px]">
            <span className="font-semibold text-[#0F172A]">
              Total Stashed: ₹{formatIndianNumber(totalSaved)}
            </span>
            <span className="tabular-nums text-[#64748B]">
              Goal Pool: ₹{formatIndianNumber(totalTarget)}
            </span>
          </div>

          <div className="w-full h-[8px] bg-[#E2E8F0] rounded-[4px] overflow-hidden">
            <div
              className="h-full rounded-[4px] bg-[#D97706] transition-all duration-500"
              style={{
                width: `${totalTarget > 0 ? Math.min(100, (totalSaved / totalTarget) * 100) : 0}%`,
              }}
            />
          </div>
        </div>
      </div>

      {/* Add Goal Modal */}
      {isAdding && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-[20px] shadow-sheet-level-3 border border-[#E2E8F0] p-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-[16px] font-semibold text-[#0F172A]">
                Create Student Savings Goal
              </h4>
              <button
                onClick={() => setIsAdding(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#64748B] hover:text-[#0F172A]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateGoal} className="space-y-3">
              <div>
                <label className="block text-[12px] font-semibold text-[#475569] mb-1">
                  Goal Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. M3 MacBook, Manali Trek, GRE Fee"
                  className="w-full h-[44px] px-3.5 rounded-[12px] border border-[#CBD5E1] text-[13px] text-[#0F172A] focus:outline-none focus:border-[#0D5C63]"
                />
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#475569] mb-1">
                  Target Amount
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[16px] font-medium text-[#475569]">
                    ₹
                  </span>
                  <input
                    type="text"
                    required
                    value={targetAmount}
                    onChange={(e) => setTargetAmount(e.target.value.replace(/[^0-9]/g, ''))}
                    className="w-full h-[44px] pl-8 pr-4 rounded-[12px] border border-[#CBD5E1] text-[16px] font-bold text-[#0F172A] tabular-nums focus:outline-none focus:border-[#0D5C63]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[12px] font-semibold text-[#475569] mb-1">
                    Category
                  </label>
                  <input
                    type="text"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="e.g. Travel, Hardware"
                    className="w-full h-[44px] px-3 rounded-[12px] border border-[#CBD5E1] text-[13px] text-[#0F172A] focus:outline-none focus:border-[#0D5C63]"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-semibold text-[#475569] mb-1">
                    Target Deadline
                  </label>
                  <input
                    type="text"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    placeholder="e.g. Jan 2027"
                    className="w-full h-[44px] px-3 rounded-[12px] border border-[#CBD5E1] text-[13px] text-[#0F172A] focus:outline-none focus:border-[#0D5C63]"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full h-[48px] rounded-[12px] bg-[#0D5C63] hover:bg-[#094045] text-white text-[13px] font-semibold transition-all"
                >
                  Start Saving Streak
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Deposit to Goal Modal */}
      {depositGoalId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white w-full max-w-sm rounded-[20px] shadow-sheet-level-3 border border-[#E2E8F0] p-6">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-[16px] font-semibold text-[#0F172A]">
                Deposit to Stash
              </h4>
              <button
                onClick={() => setDepositGoalId(null)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#64748B] hover:text-[#0F172A]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-[12px] text-[#64748B] mb-3">
              Transfer funds from your bank wallet into this savings goal.
            </p>

            <form onSubmit={handleDepositSubmit} className="space-y-4">
              <div>
                <label className="block text-[12px] font-semibold text-[#475569] mb-1">
                  Deposit Amount
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[18px] font-medium text-[#475569]">
                    ₹
                  </span>
                  <input
                    type="text"
                    autoFocus
                    value={depositAmount}
                    onChange={(e) => setDepositAmount(e.target.value.replace(/[^0-9]/g, ''))}
                    className="w-full h-[48px] pl-8 pr-4 rounded-[12px] border border-[#CBD5E1] text-[20px] font-bold text-[#0F172A] tabular-nums focus:outline-none focus:border-[#0D5C63]"
                  />
                </div>

                <div className="flex items-center gap-1.5 mt-2">
                  {[200, 500, 1000, 2000].map((amt) => (
                    <button
                      type="button"
                      key={amt}
                      onClick={() => setDepositAmount(String(amt))}
                      className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0]"
                    >
                      +₹{amt}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="w-full h-[48px] rounded-[12px] bg-[#0D5C63] hover:bg-[#094045] text-white text-[13px] font-semibold transition-all shadow-xs"
              >
                Confirm Deposit
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Goal Cards Grid */}
      <div className="space-y-3">
        {goals.map((goal) => {
          const percent = Math.min(
            100,
            Math.round((goal.currentAmount / goal.targetAmount) * 100)
          );

          return (
            <div
              key={goal.id}
              className="rounded-[20px] p-5 bg-white border border-[#E2E8F0] shadow-card-level-1 hover:border-[#CBD5E1] transition-all"
            >
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-[12px] bg-[#FFFBEB] border border-[#D97706]/20 flex items-center justify-center shrink-0">
                    {getGoalIcon(goal.title)}
                  </div>
                  <div>
                    <h4 className="text-[15px] font-semibold text-[#0F172A] leading-tight">
                      {goal.title}
                    </h4>
                    <div className="flex items-center gap-2 text-[12px] text-[#64748B] mt-0.5">
                      <span>Target: {goal.deadline}</span>
                      <span>·</span>
                      <span>{goal.category}</span>
                    </div>
                  </div>
                </div>

                {/* Streak Badge with Burnished Gold styling per spec */}
                <div className="flex items-center gap-1 text-[11px] font-semibold text-[#D97706] bg-[#FFFBEB] border border-[#D97706]/25 px-2.5 py-1 rounded-full shrink-0">
                  <Flame className="w-3.5 h-3.5 fill-[#D97706]" />
                  <span>{goal.streakDays}d streak</span>
                </div>
              </div>

              {/* Progress bar with gold accent */}
              <div className="w-full h-[8px] bg-[#E2E8F0] rounded-[4px] overflow-hidden my-3">
                <div
                  className="h-full rounded-[4px] bg-[#D97706] transition-all duration-500"
                  style={{ width: `${percent}%` }}
                />
              </div>

              {/* Bottom values and deposit action */}
              <div className="flex items-center justify-between text-[13px] pt-1">
                <div>
                  <span className="tabular-nums font-bold text-[#0F172A]">
                    ₹{formatIndianNumber(goal.currentAmount)}
                  </span>
                  <span className="text-[12px] text-[#64748B] ml-1">
                    of ₹{formatIndianNumber(goal.targetAmount)} ({percent}%)
                  </span>
                </div>

                <button
                  onClick={() => setDepositGoalId(goal.id)}
                  className="h-[34px] px-3.5 rounded-full text-[12px] font-semibold bg-[#ECFDF5] text-[#0D5C63] hover:bg-[#0D5C63] hover:text-white transition-colors flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Money</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
