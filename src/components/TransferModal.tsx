import React, { useState } from 'react';
import { Wallet } from '../types';
import { formatIndianNumber } from '../utils/formatters';
import { X, ArrowRightLeft, ArrowRight } from 'lucide-react';

interface TransferModalProps {
  isOpen: boolean;
  onClose: () => void;
  wallets: Wallet[];
  onTransfer: (fromId: string, toId: string, amount: number) => void;
}

export const TransferModal: React.FC<TransferModalProps> = ({
  isOpen,
  onClose,
  wallets,
  onTransfer,
}) => {
  if (!isOpen) return null;

  const [fromId, setFromId] = useState<string>(wallets[0]?.id || '');
  const [toId, setToId] = useState<string>(wallets[1]?.id || '');
  const [amount, setAmount] = useState<string>('500');

  const fromWallet = wallets.find((w) => w.id === fromId);
  const toWallet = wallets.find((w) => w.id === toId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseInt(amount.replace(/[^0-9]/g, ''), 10);
    if (!parsedAmount || parsedAmount <= 0) return;
    if (fromId === toId) return;
    if (fromWallet && fromWallet.balance < parsedAmount) {
      alert('Insufficient balance in source wallet');
      return;
    }

    onTransfer(fromId, toId, parsedAmount);
    onClose();
  };

  const handleSwap = () => {
    setFromId(toId);
    setToId(fromId);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-md rounded-[20px] shadow-sheet-level-3 border border-[#E2E8F0] overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-[10px] bg-[#F1F5F9] flex items-center justify-center text-[#0D5C63]">
              <ArrowRightLeft className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-[16px] font-semibold text-[#0F172A]">
                Internal Wallet Transfer
              </h3>
              <p className="text-[12px] text-[#64748B]">Move funds between campus balances</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Transfer Flow Box */}
          <div className="p-4 rounded-[16px] bg-[#F8FAFC] border border-[#E2E8F0] space-y-3">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#64748B] mb-1">
                From Wallet
              </label>
              <select
                value={fromId}
                onChange={(e) => setFromId(e.target.value)}
                className="w-full h-[44px] px-3 rounded-[10px] bg-white border border-[#CBD5E1] text-[13px] font-medium text-[#0F172A] focus:outline-none focus:border-[#0D5C63]"
              >
                {wallets.map((w) => (
                  <option key={w.id} value={w.id} disabled={w.id === toId}>
                    {w.name} (₹{formatIndianNumber(w.balance)})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex justify-center -my-1">
              <button
                type="button"
                onClick={handleSwap}
                className="w-8 h-8 rounded-full bg-white border border-[#CBD5E1] text-[#0D5C63] hover:bg-[#F1F5F9] flex items-center justify-center shadow-xs transition-transform active:rotate-180"
                title="Swap source & destination"
              >
                <ArrowRightLeft className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#64748B] mb-1">
                To Wallet
              </label>
              <select
                value={toId}
                onChange={(e) => setToId(e.target.value)}
                className="w-full h-[44px] px-3 rounded-[10px] bg-white border border-[#CBD5E1] text-[13px] font-medium text-[#0F172A] focus:outline-none focus:border-[#0D5C63]"
              >
                {wallets.map((w) => (
                  <option key={w.id} value={w.id} disabled={w.id === fromId}>
                    {w.name} (₹{formatIndianNumber(w.balance)})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Amount Input */}
          <div>
            <label className="block text-[12px] font-semibold text-[#475569] mb-1.5">
              Transfer Amount
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[22px] font-medium text-[#475569] pointer-events-none">
                ₹
              </span>
              <input
                type="text"
                value={amount}
                onChange={(e) => setAmount(e.target.value.replace(/[^0-9]/g, ''))}
                className="w-full h-[54px] pl-10 pr-4 rounded-[12px] bg-white border border-[#CBD5E1] text-[24px] font-bold text-[#0F172A] tabular-nums focus:outline-none focus:border-[#0D5C63] focus:ring-3 focus:ring-[#0D5C63]/15 transition-all"
              />
            </div>
          </div>

          {/* CTA Button */}
          <div className="pt-2">
            <button
              type="submit"
              className="w-full h-[52px] rounded-[14px] bg-[#0D5C63] hover:bg-[#094045] text-white text-[14px] font-semibold tracking-[0.01em] shadow-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <span>Confirm Instant Transfer</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
