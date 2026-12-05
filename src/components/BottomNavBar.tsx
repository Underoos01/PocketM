import React from 'react';
import { LayoutDashboard, Users, PieChart, Target, Plus } from 'lucide-react';

export type NavTab = 'overview' | 'tools' | 'budgets' | 'goals';

interface BottomNavBarProps {
  currentTab: NavTab;
  onChangeTab: (tab: NavTab) => void;
  onOpenQuickAdd: () => void;
}

export const BottomNavBar: React.FC<BottomNavBarProps> = ({
  currentTab,
  onChangeTab,
  onOpenQuickAdd,
}) => {
  const tabs = [
    { id: 'overview' as NavTab, label: 'Home', icon: LayoutDashboard },
    { id: 'tools' as NavTab, label: 'Splits & Tools', icon: Users },
    { id: 'budgets' as NavTab, label: 'Envelopes', icon: PieChart },
    { id: 'goals' as NavTab, label: 'Stash', icon: Target },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E2E8F0] shadow-sheet-level-3">
      <div className="max-w-md mx-auto px-4 h-16 flex items-center justify-around relative">
        {/* Left Tabs */}
        {tabs.slice(0, 2).map((tab) => {
          const Icon = tab.icon;
          const isActive = currentTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onChangeTab(tab.id)}
              className={`flex-1 py-1 flex flex-col items-center justify-center transition-colors min-h-[44px] cursor-pointer ${
                isActive ? 'text-[#0D5C63]' : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : 'stroke-[1.8]'}`} />
              <span
                className={`text-[11px] mt-0.5 tracking-tight ${
                  isActive ? 'font-bold' : 'font-medium'
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}

        {/* Center Floating Fast Add Action */}
        <div className="flex items-center justify-center px-2">
          <button
            onClick={onOpenQuickAdd}
            className="w-12 h-12 rounded-full bg-[#0D5C63] hover:bg-[#094045] text-white shadow-card-level-2 flex items-center justify-center transition-transform active:scale-95 cursor-pointer -mt-4 border-2 border-white"
            title="Record Spend"
          >
            <Plus className="w-6 h-6 stroke-[2.5]" />
          </button>
        </div>

        {/* Right Tabs */}
        {tabs.slice(2).map((tab) => {
          const Icon = tab.icon;
          const isActive = currentTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onChangeTab(tab.id)}
              className={`flex-1 py-1 flex flex-col items-center justify-center transition-colors min-h-[44px] cursor-pointer ${
                isActive ? 'text-[#0D5C63]' : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : 'stroke-[1.8]'}`} />
              <span
                className={`text-[11px] mt-0.5 tracking-tight ${
                  isActive ? 'font-bold' : 'font-medium'
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
