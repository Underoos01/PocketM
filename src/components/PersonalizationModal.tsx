import React, { useState } from 'react';
import { UserProfile } from '../types';
import { formatIndianNumber } from '../utils/formatters';
import { PWAInstallButton } from './PWAInstallButton';
import {
  X,
  Gauge,
  Calendar,
  Bell,
  LogOut,
  RotateCcw,
  Check,
  Sparkles,
  Smartphone,
} from 'lucide-react';

interface PersonalizationModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserProfile;
  onUpdateUser: (updatedUser: UserProfile) => void;
  onLogout: () => void;
  onOpenCategoryManager: () => void;
  onResetData: () => void;
}

export const PersonalizationModal: React.FC<PersonalizationModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onUpdateUser,
  onLogout,
  onOpenCategoryManager,
  onResetData,
}) => {
  if (!isOpen) return null;

  const [name, setName] = useState(currentUser.name);
  const [avatar, setAvatar] = useState(currentUser.avatar || '🎓');
  const [monthlyAllowance, setMonthlyAllowance] = useState(String(currentUser.monthlyAllowance || 0));
  const [limitMode, setLimitMode] = useState<'auto' | 'custom'>(currentUser.dailySpendingLimitMode || 'auto');
  const [customDailyLimit, setCustomDailyLimit] = useState(String(currentUser.customDailyLimit || 250));
  const [allowanceDay, setAllowanceDay] = useState(String(currentUser.allowanceDayOfMonth || 1));
  const [alertThreshold, setAlertThreshold] = useState(String(currentUser.alertThresholdPercent || 90));

  const avatarOptions = ['🎓', '💻', '📚', '⚡', '🎒', '🚀', '☕', '🎨', '🔬', '💡', '📊', '🌱'];

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();

    const updated: UserProfile = {
      ...currentUser,
      name: name.trim() || currentUser.name,
      avatar,
      monthlyAllowance: parseInt(monthlyAllowance.replace(/[^0-9]/g, ''), 10) || 0,
      dailySpendingLimitMode: limitMode,
      customDailyLimit: parseInt(customDailyLimit.replace(/[^0-9]/g, ''), 10) || 250,
      allowanceDayOfMonth: Math.min(31, Math.max(1, parseInt(allowanceDay, 10) || 1)),
      alertThresholdPercent: Math.min(100, Math.max(50, parseInt(alertThreshold, 10) || 90)),
    };

    onUpdateUser(updated);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-white rounded-[24px] shadow-card-level-2 border border-[#E2E8F0] overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-full bg-[#ECFDF5] border border-[#10B981]/20 flex items-center justify-center text-xl shrink-0">
              {avatar}
            </div>
            <div>
              <h3 className="text-[16px] font-bold text-[#0F172A] leading-tight">
                Personalization & App Controls
              </h3>
              <p className="text-[12px] text-[#64748B]">
                Customize your daily spending cap, name, and mobile app settings
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="p-6 overflow-y-auto space-y-5 flex-1">
          {/* Section 1: Mobile App Install Card */}
          <div>
            <span className="text-[12px] font-bold text-[#0F172A] block mb-2">
              Mobile App Installation
            </span>
            <PWAInstallButton variant="card" />
          </div>

          {/* Section 2: Daily Spending Limit & Pace Controls */}
          <div className="p-4 rounded-[18px] bg-[#F8FAFC] border border-[#E2E8F0] space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Gauge className="w-4 h-4 text-[#0D5C63]" />
                <span className="text-[13px] font-bold text-[#0F172A]">
                  Daily Spending Limit Control
                </span>
              </div>
              <span className="text-[10px] font-bold text-[#0D5C63] bg-[#ECFDF5] px-2 py-0.5 rounded-full">
                {limitMode === 'auto' ? 'Auto-Calculated' : 'Custom Fixed Cap'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setLimitMode('auto')}
                className={`p-3 rounded-[12px] text-left border transition-all cursor-pointer ${
                  limitMode === 'auto'
                    ? 'bg-white border-[#0D5C63] shadow-xs'
                    : 'bg-white/60 border-[#E2E8F0] hover:bg-white text-[#64748B]'
                }`}
              >
                <span className="text-[12px] font-bold text-[#0F172A] block">
                  Dynamic Auto-Pace
                </span>
                <span className="text-[10px] text-[#64748B] mt-0.5 block leading-relaxed">
                  Safely splits current balance by remaining days until allowance.
                </span>
              </button>

              <button
                type="button"
                onClick={() => setLimitMode('custom')}
                className={`p-3 rounded-[12px] text-left border transition-all cursor-pointer ${
                  limitMode === 'custom'
                    ? 'bg-white border-[#0D5C63] shadow-xs'
                    : 'bg-white/60 border-[#E2E8F0] hover:bg-white text-[#64748B]'
                }`}
              >
                <span className="text-[12px] font-bold text-[#0F172A] block">
                  Custom Fixed Cap
                </span>
                <span className="text-[10px] text-[#64748B] mt-0.5 block leading-relaxed">
                  Lock your maximum daily spend to an exact amount (e.g. ₹250/day).
                </span>
              </button>
            </div>

            {limitMode === 'custom' && (
              <div className="pt-1">
                <label className="block text-[11px] font-semibold text-[#475569] mb-1">
                  Fixed Daily Spend Limit (₹ / day)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 font-bold text-[#64748B]">
                    ₹
                  </span>
                  <input
                    type="number"
                    value={customDailyLimit}
                    onChange={(e) => setCustomDailyLimit(e.target.value)}
                    className="w-full h-[40px] pl-8 pr-3 rounded-[10px] border border-[#CBD5E1] bg-white text-[15px] font-bold text-[#0F172A] focus:outline-none focus:border-[#0D5C63]"
                  />
                </div>
                <div className="flex gap-1.5 mt-2">
                  {[150, 250, 350, 500].map((amt) => (
                    <button
                      type="button"
                      key={amt}
                      onClick={() => setCustomDailyLimit(String(amt))}
                      className="px-2.5 py-1 rounded-[6px] bg-white border border-[#CBD5E1] text-[11px] font-semibold text-[#475569] hover:border-[#0D5C63] cursor-pointer"
                    >
                      ₹{amt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Allowance Payday of Month */}
            <div className="grid grid-cols-2 gap-3 pt-1 border-t border-[#E2E8F0]">
              <div>
                <label className="block text-[11px] font-semibold text-[#475569] mb-1">
                  Allowance Payday (Day of Month)
                </label>
                <div className="relative">
                  <Calendar className="w-3.5 h-3.5 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="number"
                    min="1"
                    max="31"
                    value={allowanceDay}
                    onChange={(e) => setAllowanceDay(e.target.value)}
                    className="w-full h-[36px] pl-8 pr-2.5 rounded-[8px] border border-[#CBD5E1] bg-white text-[12px] font-bold text-[#0F172A]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#475569] mb-1">
                  Alert Warning Threshold (%)
                </label>
                <div className="relative">
                  <Bell className="w-3.5 h-3.5 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="number"
                    min="50"
                    max="100"
                    value={alertThreshold}
                    onChange={(e) => setAlertThreshold(e.target.value)}
                    className="w-full h-[36px] pl-8 pr-2.5 rounded-[8px] border border-[#CBD5E1] bg-white text-[12px] font-bold text-[#0F172A]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Identity & Avatar */}
          <div className="space-y-3">
            <span className="text-[13px] font-bold text-[#0F172A] block">
              Personal Identity
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-[#475569] mb-1">
                  Your Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-[38px] px-3 rounded-[10px] border border-[#CBD5E1] text-[13px] text-[#0F172A] focus:outline-none focus:border-[#0D5C63]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#475569] mb-1">
                  Monthly Allowance (₹)
                </label>
                <input
                  type="text"
                  value={monthlyAllowance}
                  onChange={(e) => setMonthlyAllowance(e.target.value.replace(/[^0-9]/g, ''))}
                  placeholder="0"
                  className="w-full h-[38px] px-3 rounded-[10px] border border-[#CBD5E1] text-[13px] font-bold text-[#0F172A] tabular-nums focus:outline-none focus:border-[#0D5C63]"
                />
              </div>
            </div>

            {/* Avatar Picker */}
            <div>
              <label className="block text-[11px] font-semibold text-[#475569] mb-1">
                Profile Avatar
              </label>
              <div className="flex items-center gap-1.5 flex-wrap">
                {avatarOptions.map((emoji) => (
                  <button
                    type="button"
                    key={emoji}
                    onClick={() => setAvatar(emoji)}
                    className={`w-8 h-8 rounded-full text-base flex items-center justify-center transition-all cursor-pointer ${
                      avatar === emoji
                        ? 'bg-[#0D5C63] text-white ring-2 ring-[#0D5C63]/30 scale-110'
                        : 'bg-[#F1F5F9] hover:bg-[#E2E8F0]'
                    }`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Quick Access to Category Control */}
          <div className="pt-2 border-t border-[#E2E8F0] flex items-center justify-between">
            <div>
              <span className="text-[12px] font-bold text-[#0F172A] block">
                Manage Budget Categories
              </span>
              <span className="text-[11px] text-[#64748B]">
                Create custom categories, edit envelope allocations & colors
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenCategoryManager();
              }}
              className="px-3 py-1.5 rounded-[8px] border border-[#0D5C63] text-[#0D5C63] hover:bg-[#ECFDF5] text-[12px] font-semibold cursor-pointer"
            >
              Open Manager
            </button>
          </div>

          {/* Account Actions */}
          <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between">
            <button
              type="button"
              onClick={onResetData}
              className="text-[12px] font-medium text-[#64748B] hover:text-[#EF4444] flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Data to Zero</span>
            </button>

            <button
              type="button"
              onClick={onLogout}
              className="px-3 py-1.5 rounded-[8px] bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#EF4444] text-[12px] font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Log Out / Switch Profile</span>
            </button>
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-[10px] text-[13px] font-semibold text-[#64748B] hover:bg-[#F1F5F9] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-[10px] bg-[#0D5C63] hover:bg-[#094045] text-white text-[13px] font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Check className="w-4 h-4" />
              <span>Save Preferences</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
