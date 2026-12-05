import React, { useState } from 'react';
import { Wallet } from '../types';
import { formatIndianNumber } from '../utils/formatters';
import {
  Plus,
  ArrowDownLeft,
  ArrowRightLeft,
  CreditCard,
  QrCode,
  Banknote,
  ShieldCheck,
  Building2,
  Copy,
  Check,
  Smartphone,
  Wallet as WalletIcon,
} from 'lucide-react';

interface HeroWalletCardProps {
  wallets: Wallet[];
  selectedWalletId: string;
  onSelectWallet: (walletId: string) => void;
  onOpenAddExpense: () => void;
  onOpenAddIncome: () => void;
  onOpenTransferModal: () => void;
}

export const HeroWalletCard: React.FC<HeroWalletCardProps> = ({
  wallets,
  selectedWalletId,
  onSelectWallet,
  onOpenAddExpense,
  onOpenAddIncome,
  onOpenTransferModal,
}) => {
  const [copiedUpi, setCopiedUpi] = useState(false);

  const selectedWallet = wallets.find((w) => w.id === selectedWalletId);
  const totalBalance = wallets.reduce((acc, w) => acc + w.balance, 0);

  // Cash vs Online Split calculation
  const onlineBalance = wallets
    .filter((w) => w.type !== 'cash')
    .reduce((acc, w) => acc + w.balance, 0);

  const cashBalance = wallets
    .filter((w) => w.type === 'cash')
    .reduce((acc, w) => acc + w.balance, 0);

  const displayAmount = selectedWalletId === 'all' ? totalBalance : selectedWallet?.balance || 0;
  const displayName = selectedWalletId === 'all' ? 'Total Student Balance' : selectedWallet?.name;

  const handleCopyUpi = () => {
    if (selectedWallet?.accountNumber?.includes('@')) {
      navigator.clipboard.writeText(selectedWallet.accountNumber);
      setCopiedUpi(true);
      setTimeout(() => setCopiedUpi(false), 2000);
    }
  };

  const getWalletIcon = (type?: string) => {
    switch (type) {
      case 'bank':
        return <Building2 className="w-4 h-4" />;
      case 'campus_card':
        return <QrCode className="w-4 h-4" />;
      case 'cash':
        return <Banknote className="w-4 h-4" />;
      case 'savings':
        return <ShieldCheck className="w-4 h-4" />;
      default:
        return <CreditCard className="w-4 h-4" />;
    }
  };

  return (
    <div className="w-full space-y-3">
      {/* Primary Hero Wallet Card Container (20px radius) */}
      <div className="rounded-[20px] p-5 bg-gradient-to-br from-[#0D5C63] to-[#083B40] text-white shadow-card-level-2 relative overflow-hidden transition-all">
        {/* Academic teal ambient glow */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#20686F]/25 rounded-full blur-3xl pointer-events-none -mr-16 -mt-16" />

        {/* Top Header Row of Card */}
        <div className="flex items-center justify-between mb-3 relative z-10">
          <div className="flex items-center gap-2">
            <span className="text-[12px] font-semibold tracking-[0.02em] uppercase text-[#90D2DA]">
              {selectedWalletId === 'all' ? 'Total Net Balance' : selectedWallet?.badgeText || 'Account'}
            </span>
            <span className="text-white/40">·</span>
            <span className="text-[12px] text-white/80">INR</span>
          </div>

          {selectedWallet?.accountNumber?.includes('@') && (
            <button
              onClick={handleCopyUpi}
              className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-[#90D2DA] text-[11px] font-medium flex items-center gap-1 transition-colors"
              title="Copy UPI ID"
            >
              {copiedUpi ? (
                <>
                  <Check className="w-3 h-3 text-[#10B981]" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  <span>{selectedWallet.accountNumber}</span>
                </>
              )}
            </button>
          )}
        </div>

        {/* Wallet Name & Account Number */}
        <div className="relative z-10">
          <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-white flex items-center gap-2">
            {selectedWalletId !== 'all' && (
              <span className="text-[#90D2DA]">{getWalletIcon(selectedWallet?.type)}</span>
            )}
            {displayName}
          </h2>
        </div>

        {/* Currency Hero Figure strictly formatted per spec */}
        <div className="my-2 relative z-10">
          <div className="tabular-nums text-[32px] font-[800] leading-[40px] tracking-[-0.03em] flex items-baseline text-white">
            <span className="font-[500] text-[26px] mr-1 select-none text-white/80">₹</span>
            <span>{formatIndianNumber(displayAmount)}</span>
            <span className="text-[16px] font-[600] ml-1 tracking-normal text-white/60">.00</span>
          </div>
        </div>

        {/* Cash vs Online Split Row (Requirement 5) */}
        {selectedWalletId === 'all' && (
          <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-white/15 relative z-10 text-[12px]">
            <div className="flex items-center gap-2 bg-white/10 px-3 py-2 rounded-[12px]">
              <Smartphone className="w-4 h-4 text-[#90D2DA] shrink-0" />
              <div className="min-w-0">
                <span className="text-white/70 block text-[11px]">Online & UPI</span>
                <span className="tabular-nums font-bold text-white text-[14px]">
                  ₹{formatIndianNumber(onlineBalance)}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 bg-white/10 px-3 py-2 rounded-[12px]">
              <Banknote className="w-4 h-4 text-[#FFDCC3] shrink-0" />
              <div className="min-w-0">
                <span className="text-white/70 block text-[11px]">Cash in Pocket</span>
                <span className="tabular-nums font-bold text-white text-[14px]">
                  ₹{formatIndianNumber(cashBalance)}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Quick Actions Bar: Income, Expense, Transfer (Requirement 5) */}
        <div className="grid grid-cols-3 gap-2 pt-3 border-t border-white/15 mt-3 relative z-10">
          {/* Add Expense Button */}
          <button
            onClick={onOpenAddExpense}
            className="h-[44px] px-2 rounded-[12px] bg-white text-[#0D5C63] hover:bg-white/95 text-[13px] font-bold flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Expense</span>
          </button>

          {/* Add Income Button */}
          <button
            onClick={onOpenAddIncome}
            className="h-[44px] px-2 rounded-[12px] bg-white/15 hover:bg-white/20 text-white text-[13px] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <ArrowDownLeft className="w-4 h-4 text-[#90D2DA]" />
            <span>Income</span>
          </button>

          {/* Transfer Button */}
          <button
            onClick={onOpenTransferModal}
            className="h-[44px] px-2 rounded-[12px] bg-white/15 hover:bg-white/20 text-white text-[13px] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <ArrowRightLeft className="w-4 h-4" />
            <span>Transfer</span>
          </button>
        </div>
      </div>

      {/* Horizontal Wallet Switcher Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
        <button
          onClick={() => onSelectWallet('all')}
          className={`h-[32px] px-3 rounded-full text-[12px] font-semibold whitespace-nowrap shrink-0 transition-all ${
            selectedWalletId === 'all'
              ? 'bg-[#0D5C63] text-white shadow-xs'
              : 'bg-white text-[#475569] border border-[#E2E8F0] hover:border-[#CBD5E1]'
          }`}
        >
          All (₹{formatIndianNumber(totalBalance)})
        </button>

        {wallets.map((wallet) => {
          const isSelected = wallet.id === selectedWalletId;
          return (
            <button
              key={wallet.id}
              onClick={() => onSelectWallet(wallet.id)}
              className={`h-[32px] px-3 rounded-full text-[12px] font-medium whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-all ${
                isSelected
                  ? 'bg-[#0D5C63] text-white shadow-xs'
                  : 'bg-white text-[#475569] border border-[#E2E8F0] hover:border-[#CBD5E1]'
              }`}
            >
              <span>{getWalletIcon(wallet.type)}</span>
              <span>{wallet.name.split('(')[0].trim()}</span>
              <span className={`tabular-nums font-semibold ${isSelected ? 'text-[#90D2DA]' : 'text-[#0F172A]'}`}>
                ₹{formatIndianNumber(wallet.balance)}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
