import React, { useState } from 'react';
import { Wallet } from '../types';
import { formatIndianNumber } from '../utils/formatters';
import { X, Building2, QrCode, Banknote, ShieldCheck, Check, Sparkles } from 'lucide-react';

interface WalletSetupModalProps {
  isOpen: boolean;
  onClose: () => void;
  wallets: Wallet[];
  onSaveWallets: (updatedWallets: Wallet[]) => void;
}

export const WalletSetupModal: React.FC<WalletSetupModalProps> = ({
  isOpen,
  onClose,
  wallets,
  onSaveWallets,
}) => {
  if (!isOpen) return null;

  const [balances, setBalances] = useState<Record<string, number>>(() => {
    const map: Record<string, number> = {};
    wallets.forEach((w) => {
      map[w.id] = w.balance;
    });
    return map;
  });

  const [names, setNames] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    wallets.forEach((w) => {
      map[w.id] = w.name;
    });
    return map;
  });

  const handleBalanceChange = (id: string, val: string) => {
    const numeric = parseInt(val.replace(/[^0-9]/g, ''), 10) || 0;
    setBalances((prev) => ({ ...prev, [id]: numeric }));
  };

  const handleNameChange = (id: string, val: string) => {
    setNames((prev) => ({ ...prev, [id]: val }));
  };

  const handleSave = () => {
    const updated = wallets.map((w) => ({
      ...w,
      balance: balances[w.id] ?? w.balance,
      name: names[w.id] || w.name,
    }));
    onSaveWallets(updated);
    onClose();
  };

  const totalCalculated = Object.values(balances).reduce((a, b) => a + b, 0);

  const getIcon = (type: string) => {
    switch (type) {
      case 'bank':
        return <Building2 className="w-5 h-5 text-[#0D5C63]" />;
      case 'campus_card':
        return <QrCode className="w-5 h-5 text-[#0D5C63]" />;
      case 'cash':
        return <Banknote className="w-5 h-5 text-[#0D5C63]" />;
      case 'savings':
        return <ShieldCheck className="w-5 h-5 text-[#D97706]" />;
      default:
        return <Building2 className="w-5 h-5 text-[#0D5C63]" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-lg rounded-[20px] shadow-sheet-level-3 overflow-hidden border border-[#E2E8F0]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
          <div>
            <h3 className="text-[18px] font-semibold text-[#0F172A] tracking-[-0.01em]">
              Student Wallet Allocations
            </h3>
            <p className="text-[13px] text-[#64748B] mt-0.5">
              Calibrate opening balances & campus accounts
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Total Aggregated Preview */}
        <div className="px-6 py-3 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-between">
          <span className="text-[13px] font-medium text-[#475569]">
            Total Working Student Capital
          </span>
          <span className="tabular-nums text-[16px] font-bold text-[#0D5C63]">
            ₹{formatIndianNumber(totalCalculated)}
          </span>
        </div>

        {/* Wallet Setup Cards matching spec:
            Outer stroke 1.5px solid #E2E8F0, padding 16px, dual-action micro-inputs */}
        <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
          {wallets.map((wallet) => (
            <div
              key={wallet.id}
              className="p-4 rounded-[16px] border-[1.5px] border-[#E2E8F0] bg-white hover:border-[#CBD5E1] transition-all"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-[12px] bg-[#ECFDF5]/60 border border-[#E2E8F0] flex items-center justify-center shrink-0">
                  {getIcon(wallet.type)}
                </div>
                <div className="flex-1">
                  <input
                    type="text"
                    value={names[wallet.id] || ''}
                    onChange={(e) => handleNameChange(wallet.id, e.target.value)}
                    className="text-[14px] font-semibold text-[#0F172A] bg-transparent border-b border-transparent hover:border-[#CBD5E1] focus:border-[#0D5C63] focus:outline-none w-full transition-colors pb-0.5"
                    placeholder="Wallet Name"
                  />
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#F1F5F9] text-[#475569]">
                      {wallet.badgeText}
                    </span>
                    <span className="text-[11px] text-[#64748B]">
                      {wallet.accountNumber}
                    </span>
                  </div>
                </div>
              </div>

              {/* Currency Input Field per spec:
                  Height 54px, radius 12px, border 1px solid #CBD5E1, focus 2px solid #0D5C63, box-shadow, ₹ prefix */}
              <div>
                <label className="block text-[11px] font-semibold text-[#64748B] uppercase tracking-wider mb-1.5">
                  Current Liquid Balance
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[16px] font-medium text-[#475569] pointer-events-none">
                    ₹
                  </span>
                  <input
                    type="text"
                    value={formatIndianNumber(balances[wallet.id] || 0)}
                    onChange={(e) => handleBalanceChange(wallet.id, e.target.value)}
                    className="w-full h-[48px] pl-8 pr-4 rounded-[12px] bg-[#FFFFFF] border border-[#CBD5E1] text-[16px] font-bold text-[#0F172A] tabular-nums focus:outline-none focus:border-[#0D5C63] focus:ring-3 focus:ring-[#0D5C63]/15 transition-all"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Footer actions */}
        <div className="px-6 py-4 bg-[#F8FAFC] border-t border-[#E2E8F0] flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            className="h-[46px] px-5 rounded-[12px] text-[14px] font-medium text-[#64748B] hover:text-[#0F172A] hover:bg-[#E2E8F0]/60 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="h-[46px] px-6 rounded-[12px] text-[14px] font-semibold bg-[#0D5C63] hover:bg-[#094045] text-white flex items-center gap-2 shadow-sm transition-all"
          >
            <Check className="w-4 h-4" />
            <span>Update Balances</span>
          </button>
        </div>
      </div>
    </div>
  );
};
