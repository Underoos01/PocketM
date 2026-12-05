import React, { useState } from 'react';
import { BillSplit, CampusDue } from '../types';
import { BillSplitterTool } from './Tools/BillSplitterTool';
import { AffordabilityTool } from './Tools/AffordabilityTool';
import { DailyBurnSimulator } from './Tools/DailyBurnSimulator';
import { CampusDuesTool } from './Tools/CampusDuesTool';
import {
  Users,
  ShieldAlert,
  Gauge,
  CalendarClock,
} from 'lucide-react';

interface ToolsViewProps {
  totalLiquidBalance: number;
  pendingDuesTotal: number;
  splits: BillSplit[];
  dues: CampusDue[];
  onAddSplit: (split: BillSplit) => void;
  onSettleDebt: (splitId: string, memberId: string, amount: number) => void;
  onAddDue: (due: CampusDue) => void;
  onSettleDue: (dueId: string) => void;
  onLogPurchaseAsExpense: (title: string, amount: number) => void;
}

export const ToolsView: React.FC<ToolsViewProps> = ({
  totalLiquidBalance,
  pendingDuesTotal,
  splits,
  dues,
  onAddSplit,
  onSettleDebt,
  onAddDue,
  onSettleDue,
  onLogPurchaseAsExpense,
}) => {
  const [activeTab, setActiveTab] = useState<'split' | 'afford' | 'simulator' | 'dues'>('split');

  const tools = [
    {
      id: 'split',
      label: 'Shared Bills & Splits',
      icon: <Users className="w-4 h-4" />,
      desc: 'Shared bills, Wi-Fi & food with UPI',
    },
    {
      id: 'afford',
      label: 'Can I Afford This?',
      icon: <ShieldAlert className="w-4 h-4" />,
      desc: 'Impulse guard & spend advisor',
    },
    {
      id: 'simulator',
      label: 'Pace Simulator',
      icon: <Gauge className="w-4 h-4" />,
      desc: 'What-if daily runway calculations',
    },
    {
      id: 'dues',
      label: 'Campus Timeline',
      icon: <CalendarClock className="w-4 h-4" />,
      desc: 'Exam fees & stipends',
    },
  ];

  return (
    <div className="space-y-4">
      {/* Tool Navigation Tabs */}
      <div className="p-1 bg-[#ECEEF0] rounded-[16px] flex items-center gap-1 overflow-x-auto no-scrollbar">
        {tools.map((t) => {
          const isActive = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as any)}
              className={`flex-1 min-w-[120px] py-2 px-3 rounded-[12px] text-[12px] font-semibold flex items-center justify-center gap-1.5 transition-all whitespace-nowrap cursor-pointer ${
                isActive
                  ? 'bg-white text-[#0D5C63] shadow-xs'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              <span>{t.icon}</span>
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Render Active Tool */}
      {activeTab === 'split' && (
        <BillSplitterTool
          splits={splits}
          onAddSplit={onAddSplit}
          onSettleDebt={onSettleDebt}
        />
      )}

      {activeTab === 'afford' && (
        <AffordabilityTool
          totalLiquidBalance={totalLiquidBalance}
          pendingDuesTotal={pendingDuesTotal}
          onLogPurchaseAsExpense={onLogPurchaseAsExpense}
        />
      )}

      {activeTab === 'simulator' && (
        <DailyBurnSimulator
          totalLiquidBalance={totalLiquidBalance}
          pendingDuesTotal={pendingDuesTotal}
        />
      )}

      {activeTab === 'dues' && (
        <CampusDuesTool
          dues={dues}
          onAddDue={onAddDue}
          onSettleDue={onSettleDue}
        />
      )}
    </div>
  );
};
