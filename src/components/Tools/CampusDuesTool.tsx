import React, { useState } from 'react';
import { CampusDue } from '../../types';
import { formatIndianNumber } from '../../utils/formatters';
import {
  CalendarClock,
  Plus,
  CheckCircle2,
  Clock,
  GraduationCap,
  Home,
  FileText,
  X,
  IndianRupee,
} from 'lucide-react';

interface CampusDuesToolProps {
  dues: CampusDue[];
  onAddDue: (due: CampusDue) => void;
  onSettleDue: (dueId: string) => void;
}

export const CampusDuesTool: React.FC<CampusDuesToolProps> = ({
  dues,
  onAddDue,
  onSettleDue,
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('1500');
  const [dueDate, setDueDate] = useState('In 10 days');
  const [type, setType] = useState<CampusDue['type']>('exam');
  const [isCredit, setIsCredit] = useState(false);
  const [description, setDescription] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseInt(amount.replace(/[^0-9]/g, ''), 10);
    if (!parsedAmount || parsedAmount <= 0) return;

    const newDue: CampusDue = {
      id: `due-${Date.now()}`,
      title: title.trim() || 'College Due',
      amount: parsedAmount,
      dueDate: dueDate.trim() || 'Upcoming',
      type,
      isCredit,
      status: 'pending',
      description: description.trim() || undefined,
    };

    onAddDue(newDue);
    setIsAdding(false);
    setTitle('');
  };

  const pendingDues = dues.filter((d) => d.status === 'pending');
  const settledDues = dues.filter((d) => d.status === 'settled');

  const totalPayable = pendingDues
    .filter((d) => !d.isCredit)
    .reduce((sum, d) => sum + d.amount, 0);

  const totalReceivable = pendingDues
    .filter((d) => d.isCredit)
    .reduce((sum, d) => sum + d.amount, 0);

  const getDueIcon = (t: string) => {
    switch (t) {
      case 'exam':
      case 'tuition':
        return <GraduationCap className="w-4 h-4 text-[#0D5C63]" />;
      case 'hostel':
      case 'mess':
        return <Home className="w-4 h-4 text-[#0D5C63]" />;
      case 'stipend':
        return <IndianRupee className="w-4 h-4 text-[#10B981]" />;
      default:
        return <FileText className="w-4 h-4 text-[#0D5C63]" />;
    }
  };

  return (
    <div className="space-y-4">
      {/* Header card */}
      <div className="rounded-[20px] p-5 bg-white border border-[#E2E8F0] shadow-card-level-1">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-[10px] bg-[#ECFDF5] flex items-center justify-center text-[#0D5C63]">
                <CalendarClock className="w-4 h-4" />
              </div>
              <h3 className="text-[16px] font-semibold text-[#0F172A]">
                Campus Dues & Stipend Timeline
              </h3>
            </div>
            <p className="text-[12px] text-[#64748B] mt-1">
              Semester exams, project kit fees, college dues & merit stipends
            </p>
          </div>

          <button
            onClick={() => setIsAdding(true)}
            className="h-[42px] px-4 rounded-[12px] bg-[#0D5C63] hover:bg-[#094045] text-white text-[13px] font-semibold flex items-center justify-center gap-1.5 transition-all shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Due Date</span>
          </button>
        </div>

        {/* Aggregate Strip */}
        <div className="grid grid-cols-2 gap-3 mt-4 pt-3 border-t border-[#E2E8F0]">
          <div>
            <span className="text-[11px] font-medium text-[#64748B] block">
              Pending Outflows
            </span>
            <span className="tabular-nums text-[16px] font-bold text-[#EF4444]">
              ₹{formatIndianNumber(totalPayable)}
            </span>
          </div>
          <div>
            <span className="text-[11px] font-medium text-[#64748B] block">
              Expected Stipend Inflows
            </span>
            <span className="tabular-nums text-[16px] font-bold text-[#10B981]">
              ₹{formatIndianNumber(totalReceivable)}
            </span>
          </div>
        </div>
      </div>

      {/* Add Modal */}
      {isAdding && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-[20px] shadow-sheet-level-3 border border-[#E2E8F0] p-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-[16px] font-semibold text-[#0F172A]">
                Schedule Campus Due
              </h4>
              <button
                onClick={() => setIsAdding(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#64748B] hover:text-[#0F172A]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAdd} className="space-y-3">
              <div>
                <label className="block text-[12px] font-semibold text-[#475569] mb-1">
                  Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. End Semester Exam Fee, Mess Dues"
                  className="w-full h-[44px] px-3.5 rounded-[12px] border border-[#CBD5E1] text-[13px] text-[#0F172A] focus:outline-none focus:border-[#0D5C63]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[12px] font-semibold text-[#475569] mb-1">
                    Amount
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[16px] font-medium text-[#475569]">
                      ₹
                    </span>
                    <input
                      type="text"
                      required
                      value={amount}
                      onChange={(e) => setAmount(e.target.value.replace(/[^0-9]/g, ''))}
                      className="w-full h-[44px] pl-7 pr-3 rounded-[12px] border border-[#CBD5E1] text-[16px] font-bold text-[#0F172A] tabular-nums focus:outline-none focus:border-[#0D5C63]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[12px] font-semibold text-[#475569] mb-1">
                    Timeline / Due Date
                  </label>
                  <input
                    type="text"
                    required
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    placeholder="e.g. In 5 days, 28 Nov"
                    className="w-full h-[44px] px-3 rounded-[12px] border border-[#CBD5E1] text-[13px] text-[#0F172A] focus:outline-none focus:border-[#0D5C63]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#475569] mb-1">
                  Type
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsCredit(false)}
                    className={`flex-1 py-2 rounded-[10px] text-[12px] font-semibold transition-all ${
                      !isCredit
                        ? 'bg-[#FEF2F2] text-[#EF4444] border border-[#EF4444]/30'
                        : 'bg-[#F1F5F9] text-[#64748B]'
                    }`}
                  >
                    Fee / Outflow
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsCredit(true)}
                    className={`flex-1 py-2 rounded-[10px] text-[12px] font-semibold transition-all ${
                      isCredit
                        ? 'bg-[#ECFDF5] text-[#10B981] border border-[#10B981]/30'
                        : 'bg-[#F1F5F9] text-[#64748B]'
                    }`}
                  >
                    Stipend / Inflow
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#475569] mb-1">
                  Note
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. Dean office receipt required"
                  className="w-full h-[40px] px-3 rounded-[10px] border border-[#CBD5E1] text-[12px] text-[#0F172A] focus:outline-none focus:border-[#0D5C63]"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full h-[48px] rounded-[12px] bg-[#0D5C63] hover:bg-[#094045] text-white text-[13px] font-semibold transition-all"
                >
                  Schedule Campus Due
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Dues List */}
      <div className="space-y-2.5">
        {dues.map((due) => {
          const isSettled = due.status === 'settled';

          return (
            <div
              key={due.id}
              className={`rounded-[16px] p-4 bg-white border transition-all flex items-center justify-between gap-3 ${
                isSettled
                  ? 'border-[#E2E8F0] opacity-60 bg-[#F8FAFC]'
                  : 'border-[#E2E8F0] shadow-card-level-1 hover:border-[#CBD5E1]'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-10 h-10 rounded-[12px] flex items-center justify-center shrink-0 ${
                    due.isCredit ? 'bg-[#ECFDF5]' : 'bg-[#FEF2F2]'
                  }`}
                >
                  {getDueIcon(due.type)}
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="text-[14px] font-semibold text-[#0F172A] truncate">
                      {due.title}
                    </h4>
                    {due.isCredit && (
                      <span className="text-[10px] font-bold text-[#10B981] bg-[#ECFDF5] px-1.5 py-0.5 rounded-full">
                        Incoming
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 text-[12px] text-[#64748B] mt-0.5">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{due.dueDate}</span>
                    {due.description && (
                      <>
                        <span>·</span>
                        <span className="truncate max-w-[140px]">{due.description}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <div className="text-right">
                  <div
                    className={`tabular-nums text-[16px] font-bold ${
                      due.isCredit ? 'text-[#10B981]' : 'text-[#0F172A]'
                    }`}
                  >
                    {due.isCredit ? '+' : ''}₹{formatIndianNumber(due.amount)}
                  </div>
                </div>

                {!isSettled ? (
                  <button
                    onClick={() => onSettleDue(due.id)}
                    className="h-[34px] px-3 rounded-full text-[12px] font-semibold bg-[#0D5C63] hover:bg-[#094045] text-white transition-colors"
                  >
                    Mark Paid
                  </button>
                ) : (
                  <span className="flex items-center gap-1 text-[12px] font-semibold text-[#10B981] bg-[#ECFDF5] px-2.5 py-1 rounded-full">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Settled</span>
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
