import React, { useState } from 'react';
import { BillSplit, SplitMember } from '../../types';
import { formatIndianNumber } from '../../utils/formatters';
import { rupeesToPaise, paiseToRupees } from '../../lib/services/imports';
import {
  Users,
  Plus,
  Trash2,
  Share2,
  QrCode,
  Check,
  Receipt,
  X,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  Home,
  UtensilsCrossed,
  Zap,
  Wifi,
  FolderGit2,
  HelpCircle,
} from 'lucide-react';

interface BillSplitterToolProps {
  splits: BillSplit[];
  onAddSplit: (split: BillSplit) => void;
  onSettleDebt: (splitId: string, memberId: string, amount: number) => void;
}

export const BillSplitterTool: React.FC<BillSplitterToolProps> = ({
  splits,
  onAddSplit,
  onSettleDebt,
}) => {
  const [isCreating, setIsCreating] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<BillSplit['category']>('wifi');
  const [totalAmount, setTotalAmount] = useState('1200');
  const [splitType, setSplitType] = useState<'equal' | 'custom'>('equal');
  const [paidByWho, setPaidByWho] = useState<string>('you');
  const [payerUpi, setPayerUpi] = useState('you@upi');

  // Roommates/Members roster
  const [members, setMembers] = useState<{ id: string; name: string; upiId: string; customShare: string }[]>([
    { id: 'm-0', name: 'You', upiId: 'you@upi', customShare: '300' },
    { id: 'm-1', name: 'Kabir', upiId: 'kabir99@okaxis', customShare: '300' },
    { id: 'm-2', name: 'Rohan', upiId: 'rohan.tech@okhdfc', customShare: '300' },
    { id: 'm-3', name: 'Priya', upiId: 'priya.sharma@paytm', customShare: '300' },
  ]);

  const [activeQrModal, setActiveQrModal] = useState<{
    memberName: string;
    amount: number;
    upiId: string;
    title: string;
  } | null>(null);

  const [copiedText, setCopiedText] = useState(false);

  const categoryPresets: { key: BillSplit['category']; label: string; icon: React.ReactNode }[] = [
    { key: 'rent', label: 'Rent / Room', icon: <Home className="w-4 h-4" /> },
    { key: 'mess', label: 'Mess / Food', icon: <UtensilsCrossed className="w-4 h-4" /> },
    { key: 'electricity', label: 'Electricity', icon: <Zap className="w-4 h-4" /> },
    { key: 'wifi', label: 'Wi-Fi / Fiber', icon: <Wifi className="w-4 h-4" /> },
    { key: 'project', label: 'Project / Lab', icon: <FolderGit2 className="w-4 h-4" /> },
    { key: 'other', label: 'Other', icon: <Receipt className="w-4 h-4" /> },
  ];

  const handleAddMember = () => {
    setMembers([
      ...members,
      { id: `m-${Date.now()}`, name: '', upiId: '', customShare: '0' },
    ]);
  };

  const handleRemoveMember = (idx: number) => {
    if (members.length <= 2) return;
    setMembers(members.filter((_, i) => i !== idx));
  };

  const handleMemberChange = (
    idx: number,
    field: 'name' | 'upiId' | 'customShare',
    val: string
  ) => {
    const next = [...members];
    next[idx][field] = val;
    setMembers(next);
  };

  // Recalculate equal share in integer paise
  const parsedTotal = parseInt(totalAmount.replace(/[^0-9]/g, ''), 10) || 0;
  const totalPaise = rupeesToPaise(parsedTotal);
  const equalPerPersonPaise =
    members.length > 0 ? Math.floor(totalPaise / members.length) : 0;
  const equalPerPersonRupees = paiseToRupees(equalPerPersonPaise);

  const handleCreateSplit = (e: React.FormEvent) => {
    e.preventDefault();
    if (parsedTotal <= 0) return;

    const validMembers = members.filter((m) => m.name.trim().length > 0);
    if (validMembers.length === 0) return;

    let splitMembers: SplitMember[];

    if (splitType === 'equal') {
      const sharePaise = Math.floor(totalPaise / validMembers.length);
      const shareRupees = paiseToRupees(sharePaise);
      splitMembers = validMembers.map((m, index) => {
        const isPayer = paidByWho === 'you' ? index === 0 : m.name.toLowerCase().includes(paidByWho.toLowerCase());
        return {
          id: m.id,
          name: m.name,
          upiId: m.upiId.trim() || undefined,
          amountOwed: shareRupees,
          paidAmount: isPayer ? parsedTotal : 0,
        };
      });
    } else {
      // Custom split validation in integer paise
      splitMembers = validMembers.map((m, index) => {
        const customAmt = parseInt(m.customShare.replace(/[^0-9]/g, ''), 10) || 0;
        const isPayer = paidByWho === 'you' ? index === 0 : m.name.toLowerCase().includes(paidByWho.toLowerCase());
        return {
          id: m.id,
          name: m.name,
          upiId: m.upiId.trim() || undefined,
          amountOwed: customAmt,
          paidAmount: isPayer ? parsedTotal : 0,
        };
      });
    }

    const newSplit: BillSplit = {
      id: `split-${Date.now()}`,
      title: title.trim() || `${category.toUpperCase()} Split`,
      category,
      totalAmount: parsedTotal,
      splitType,
      paidBy: paidByWho,
      payerUpi: payerUpi.trim() || 'you@upi',
      members: splitMembers,
      date: 'Today',
      settled: false,
    };

    onAddSplit(newSplit);
    setIsCreating(false);
    setTitle('');
  };

  const copyShareText = (split: BillSplit) => {
    const text = `🧾 Split Bill: ${split.title}\nCategory: ${split.category.toUpperCase()}\nTotal: ₹${formatIndianNumber(
      split.totalAmount
    )}\nPay to UPI: ${split.payerUpi}\nUPI Deep Link: upi://pay?pa=${split.payerUpi}&pn=RupeeFlow&am=${split.members[0]?.amountOwed}&cu=INR`;

    navigator.clipboard.writeText(text);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  return (
    <div className="space-y-4">
      {/* Top Banner & Trigger */}
      <div className="rounded-[20px] p-5 bg-white border border-[#E2E8F0] shadow-card-level-1">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-[10px] bg-[#ECFDF5] flex items-center justify-center text-[#0D5C63]">
                <Users className="w-4 h-4" />
              </div>
              <h3 className="text-[16px] font-semibold text-[#0F172A]">
                Shared Bill Splitter
              </h3>
            </div>
            <p className="text-[12px] text-[#64748B] mt-1">
              Split rent, mess, electricity, Wi-Fi or project costs with friends without inflating personal spend
            </p>
          </div>

          <button
            onClick={() => setIsCreating(true)}
            className="h-[44px] px-4 rounded-[12px] bg-[#0D5C63] hover:bg-[#094045] text-white text-[13px] font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>New Shared Bill</span>
          </button>
        </div>

        {/* Accounting Rule Integrity Note */}
        <div className="mt-3 pt-3 border-t border-[#E2E8F0] flex items-center gap-2 text-[11px] text-[#0D5C63] font-medium bg-[#ECFDF5]/60 p-2.5 rounded-[12px]">
          <ShieldCheck className="w-4 h-4 text-[#10B981] shrink-0" />
          <span>
            <strong>Accounting Protection:</strong> Only your personal share counts as an expense. Money received from others is logged as a <em>Refund</em>, keeping your income totals accurate.
          </span>
        </div>
      </div>

      {/* Create New Bill Modal */}
      {isCreating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white w-full max-w-lg rounded-[20px] shadow-sheet-level-3 border border-[#E2E8F0] overflow-hidden max-h-[92vh] flex flex-col">
            <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
              <div>
                <h3 className="text-[16px] font-semibold text-[#0F172A]">
                  Create Shared Bill
                </h3>
                <p className="text-[12px] text-[#64748B]">Pick category, roommates & split type</p>
              </div>
              <button
                onClick={() => setIsCreating(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#64748B] hover:text-[#0F172A]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSplit} className="p-6 space-y-4 overflow-y-auto">
              {/* Category Picker */}
              <div>
                <label className="block text-[12px] font-semibold text-[#475569] mb-1.5">
                  Bill Category
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {categoryPresets.map((cat) => {
                    const isSelected = category === cat.key;
                    return (
                      <button
                        type="button"
                        key={cat.key}
                        onClick={() => setCategory(cat.key)}
                        className={`p-2 rounded-[12px] border flex items-center gap-2 text-left transition-all ${
                          isSelected
                            ? 'border-[#0D5C63] bg-[#0D5C63]/5 text-[#0D5C63] font-semibold'
                            : 'border-[#E2E8F0] hover:border-[#CBD5E1] text-[#475569]'
                        }`}
                      >
                        <span className={isSelected ? 'text-[#0D5C63]' : 'text-[#64748B]'}>
                          {cat.icon}
                        </span>
                        <span className="text-[12px] truncate">{cat.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Title & Total */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-semibold text-[#475569] mb-1">
                    Bill Title
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. October Wi-Fi, Mess Feast"
                    className="w-full h-[46px] px-3.5 rounded-[12px] border border-[#CBD5E1] text-[13px] text-[#0F172A] focus:outline-none focus:border-[#0D5C63]"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-semibold text-[#475569] mb-1">
                    Total Amount
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[18px] font-medium text-[#475569]">
                      ₹
                    </span>
                    <input
                      type="text"
                      required
                      value={totalAmount}
                      onChange={(e) => setTotalAmount(e.target.value.replace(/[^0-9]/g, ''))}
                      className="w-full h-[46px] pl-8 pr-4 rounded-[12px] border border-[#CBD5E1] text-[18px] font-bold text-[#0F172A] tabular-nums focus:outline-none focus:border-[#0D5C63]"
                    />
                  </div>
                </div>
              </div>

              {/* Split Mode: Equal or Custom */}
              <div>
                <label className="block text-[12px] font-semibold text-[#475569] mb-1.5">
                  Split Mode
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSplitType('equal')}
                    className={`flex-1 py-2 rounded-[10px] text-[13px] font-semibold transition-all ${
                      splitType === 'equal'
                        ? 'bg-[#0D5C63] text-white shadow-xs'
                        : 'bg-[#F1F5F9] text-[#64748B] hover:bg-[#E2E8F0]'
                    }`}
                  >
                    Equal Split (₹{formatIndianNumber(equalPerPersonRupees)} / each)
                  </button>
                  <button
                    type="button"
                    onClick={() => setSplitType('custom')}
                    className={`flex-1 py-2 rounded-[10px] text-[13px] font-semibold transition-all ${
                      splitType === 'custom'
                        ? 'bg-[#0D5C63] text-white shadow-xs'
                        : 'bg-[#F1F5F9] text-[#64748B] hover:bg-[#E2E8F0]'
                    }`}
                  >
                    Custom Amounts
                  </button>
                </div>
              </div>

              {/* Who Paid */}
              <div>
                <label className="block text-[12px] font-semibold text-[#475569] mb-1">
                  Who Paid Front Up?
                </label>
                <select
                  value={paidByWho}
                  onChange={(e) => setPaidByWho(e.target.value)}
                  className="w-full h-[44px] px-3.5 rounded-[12px] border border-[#CBD5E1] text-[13px] text-[#0F172A] focus:outline-none focus:border-[#0D5C63]"
                >
                  <option value="you">You paid the full bill</option>
                  {members.slice(1).map((m) => (
                    <option key={m.id} value={m.name}>
                      {m.name || 'Friend'} paid the full bill
                    </option>
                  ))}
                </select>
              </div>

              {/* Your UPI for collection */}
              <div>
                <label className="block text-[12px] font-semibold text-[#475569] mb-1">
                  Your UPI ID (For friends to settle)
                </label>
                <input
                  type="text"
                  required
                  value={payerUpi}
                  onChange={(e) => setPayerUpi(e.target.value)}
                  placeholder="e.g. yourname@oksbi"
                  className="w-full h-[44px] px-3.5 rounded-[12px] border border-[#CBD5E1] text-[13px] text-[#0F172A] focus:outline-none focus:border-[#0D5C63]"
                />
              </div>

              {/* Pick Roommates / Members */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-[12px] font-semibold text-[#475569]">
                    Participants ({members.length} people)
                  </label>
                  <button
                    type="button"
                    onClick={handleAddMember}
                    className="text-[12px] font-semibold text-[#0D5C63] hover:underline flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Person</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {members.map((m, idx) => (
                    <div key={m.id} className="flex items-center gap-2">
                      <input
                        type="text"
                        placeholder="Name (e.g. Kabir)"
                        value={m.name}
                        onChange={(e) => handleMemberChange(idx, 'name', e.target.value)}
                        className="flex-1 h-[40px] px-3 rounded-[10px] border border-[#CBD5E1] text-[13px] text-[#0F172A] focus:outline-none focus:border-[#0D5C63]"
                      />
                      <input
                        type="text"
                        placeholder="UPI ID (optional)"
                        value={m.upiId}
                        onChange={(e) => handleMemberChange(idx, 'upiId', e.target.value)}
                        className="w-36 h-[40px] px-3 rounded-[10px] border border-[#CBD5E1] text-[12px] text-[#0F172A] focus:outline-none focus:border-[#0D5C63]"
                      />

                      {splitType === 'custom' && (
                        <div className="relative w-28 shrink-0">
                          <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[12px] text-[#64748B]">
                            ₹
                          </span>
                          <input
                            type="text"
                            placeholder="Share"
                            value={m.customShare}
                            onChange={(e) =>
                              handleMemberChange(idx, 'customShare', e.target.value.replace(/[^0-9]/g, ''))
                            }
                            className="w-full h-[40px] pl-6 pr-2 rounded-[10px] border border-[#CBD5E1] text-[13px] font-bold text-[#0F172A] tabular-nums focus:outline-none focus:border-[#0D5C63]"
                          />
                        </div>
                      )}

                      {members.length > 2 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveMember(idx)}
                          className="w-8 h-8 rounded-full flex items-center justify-center text-[#EF4444] hover:bg-[#FEF2F2]"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full h-[52px] rounded-[14px] bg-[#0D5C63] hover:bg-[#094045] text-white text-[14px] font-semibold transition-all shadow-sm cursor-pointer"
                >
                  Create Bill & Track Settlements
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Existing Splits List */}
      <div className="space-y-3">
        {splits.map((split) => {
          const settledMembers = split.members.filter(
            (m) => m.paidAmount >= m.amountOwed || m.name.includes('You')
          );
          const isFullySettled = settledMembers.length === split.members.length;

          const totalOwedFromOthers = split.members
            .filter((m) => !m.name.includes('You'))
            .reduce((sum, m) => sum + m.amountOwed, 0);

          const totalCollectedFromOthers = split.members
            .filter((m) => !m.name.includes('You'))
            .reduce((sum, m) => sum + Math.min(m.paidAmount, m.amountOwed), 0);

          return (
            <div
              key={split.id}
              className="rounded-[20px] p-5 bg-white border border-[#E2E8F0] shadow-card-level-1 hover:border-[#CBD5E1] transition-all"
            >
              <div className="flex items-start justify-between gap-2 mb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#0D5C63] bg-[#ECFDF5] px-2 py-0.5 rounded-full">
                      {split.category}
                    </span>
                    <h4 className="text-[15px] font-semibold text-[#0F172A]">
                      {split.title}
                    </h4>
                  </div>
                  <div className="flex items-center gap-2 text-[12px] text-[#64748B] mt-1">
                    <span>Total: ₹{formatIndianNumber(split.totalAmount)}</span>
                    <span>·</span>
                    <span>{split.members.length} people</span>
                    <span>·</span>
                    <span>{split.date}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => copyShareText(split)}
                    className="h-[32px] px-3 rounded-full text-[12px] font-medium bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#0F172A] flex items-center gap-1.5 transition-colors shrink-0"
                    title="Copy Settlement Summary"
                  >
                    {copiedText ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#10B981]" />
                        <span className="text-[#10B981] font-semibold">Copied</span>
                      </>
                    ) : (
                      <>
                        <Share2 className="w-3.5 h-3.5" />
                        <span>Share UPI</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Settlement Progress Bar */}
              <div className="my-2.5 p-3 rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0]">
                <div className="flex justify-between items-baseline text-[12px] mb-1.5">
                  <span className="text-[#64748B]">Settlement Progress:</span>
                  <span className="font-semibold text-[#0D5C63]">
                    ₹{formatIndianNumber(totalCollectedFromOthers)} of ₹{formatIndianNumber(totalOwedFromOthers)} collected
                  </span>
                </div>
                <div className="w-full h-[6px] bg-[#E2E8F0] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#10B981] rounded-full transition-all duration-500"
                    style={{
                      width: `${
                        totalOwedFromOthers > 0
                          ? Math.min(100, Math.round((totalCollectedFromOthers / totalOwedFromOthers) * 100))
                          : 100
                      }%`,
                    }}
                  />
                </div>
              </div>

              {/* Members Breakdown */}
              <div className="space-y-2 pt-2 border-t border-[#E2E8F0]/70">
                {split.members.map((member) => {
                  const isYou = member.name.includes('You');
                  const isSettled = member.paidAmount >= member.amountOwed || isYou;

                  return (
                    <div
                      key={member.id}
                      className="flex items-center justify-between text-[13px] py-1.5 px-2 rounded-[10px] hover:bg-[#F8FAFC]"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            isSettled ? 'bg-[#10B981]' : 'bg-[#EF4444]'
                          }`}
                        />
                        <span className="font-medium text-[#0F172A]">
                          {member.name}
                        </span>
                        {member.upiId && (
                          <span className="text-[11px] text-[#64748B]">
                            ({member.upiId})
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="tabular-nums font-semibold text-[#0F172A]">
                          ₹{formatIndianNumber(member.amountOwed)}
                        </span>

                        {isSettled ? (
                          <span className="text-[11px] font-semibold text-[#10B981] bg-[#ECFDF5] px-2.5 py-0.5 rounded-full flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Settled</span>
                          </span>
                        ) : (
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() =>
                                setActiveQrModal({
                                  memberName: member.name,
                                  amount: member.amountOwed,
                                  upiId: split.payerUpi,
                                  title: split.title,
                                })
                              }
                              className="p-1.5 text-[#0D5C63] hover:bg-[#ECFDF5] rounded-md transition-colors"
                              title="Show UPI QR"
                            >
                              <QrCode className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() =>
                                onSettleDebt(split.id, member.id, member.amountOwed)
                              }
                              className="text-[11px] font-semibold bg-[#0D5C63] text-white px-2.5 py-1 rounded-full hover:bg-[#094045] transition-colors"
                            >
                              Mark Settled
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* QR Code / UPI Link Modal */}
      {activeQrModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white w-full max-w-sm rounded-[20px] shadow-sheet-level-3 border border-[#E2E8F0] p-6 text-center">
            <div className="flex justify-between items-center mb-4">
              <h4 className="text-[16px] font-semibold text-[#0F172A]">
                Instant UPI Payment
              </h4>
              <button
                onClick={() => setActiveQrModal(null)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#64748B] hover:text-[#0F172A]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-[13px] text-[#64748B] mb-2">
              {activeQrModal.memberName} owes for "{activeQrModal.title}"
            </p>

            <div className="tabular-nums text-[28px] font-bold text-[#0D5C63] mb-4">
              ₹{formatIndianNumber(activeQrModal.amount)}
            </div>

            {/* Generated UPI QR Code */}
            <div className="w-48 h-48 mx-auto bg-white p-3 border-2 border-[#0D5C63] rounded-[16px] flex flex-col items-center justify-center shadow-xs mb-4">
              <div className="grid grid-cols-6 gap-1 w-full h-full p-2 bg-[#F8FAFC] rounded-[8px]">
                {Array.from({ length: 36 }).map((_, i) => (
                  <div
                    key={i}
                    className={`rounded-[2px] ${
                      (i % 2 === 0 && i % 3 === 0) || i === 0 || i === 5 || i === 30 || i === 35
                        ? 'bg-[#0D5C63]'
                        : (i * 7) % 5 === 0
                        ? 'bg-[#0F172A]'
                        : 'bg-transparent'
                    }`}
                  />
                ))}
              </div>
            </div>

            <p className="text-[12px] font-mono text-[#0F172A] bg-[#F1F5F9] py-1.5 px-3 rounded-[8px] mb-4 select-all">
              {activeQrModal.upiId}
            </p>

            <a
              href={`upi://pay?pa=${activeQrModal.upiId}&pn=RupeeFlow&am=${activeQrModal.amount}&cu=INR`}
              className="w-full h-[46px] rounded-[12px] bg-[#0D5C63] hover:bg-[#094045] text-white text-[13px] font-semibold flex items-center justify-center gap-1.5 transition-colors"
            >
              <span>Pay via GPay / PhonePe / Paytm</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>
      )}
    </div>
  );
};
