import { NavTab } from './BottomNavBar';
import { UserProfile } from '../types';
import { PWAInstallButton } from './PWAInstallButton';
import { Plus, Smartphone, Monitor, RotateCcw, Sliders, Sparkles, User } from 'lucide-react';

interface TopBarProps {
  currentTab: NavTab;
  onChangeTab: (tab: NavTab) => void;
  onOpenAddModal: () => void;
  onResetData: () => void;
  isDeviceFrame: boolean;
  onToggleDeviceFrame: () => void;
  currentUser?: UserProfile | null;
  onOpenPersonalization?: () => void;
  onOpenCategoryManager?: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  currentTab,
  onChangeTab,
  onOpenAddModal,
  onResetData,
  isDeviceFrame,
  onToggleDeviceFrame,
  currentUser,
  onOpenPersonalization,
  onOpenCategoryManager,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E2E8F0]">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
        {/* Zone 1: Single text element wordmark + short friendly student tagline */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="w-8 h-8 rounded-[10px] bg-[#0D5C63] text-white flex items-center justify-center font-bold text-base shadow-xs select-none">
            ₹
          </div>
          <div>
            <div className="flex items-center gap-1.5 leading-none">
              <span className="text-[17px] font-extrabold tracking-tight text-[#0F172A] whitespace-nowrap">
                RupeeFlow
              </span>
              <span className="hidden sm:inline-block text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#ECFDF5] text-[#0D5C63] border border-[#10B981]/20">
                Student Toolkit
              </span>
            </div>
            {currentUser ? (
              <span className="text-[10px] text-[#64748B] hidden md:block">
                {currentUser.name} • Pocket Budget & Daily Pace
              </span>
            ) : (
              <span className="text-[10px] text-[#64748B] hidden md:block">
                Daily spend pace & shared bills
              </span>
            )}
          </div>
        </div>

        {/* Zone 2: Navigation Links */}
        <nav className="hidden md:flex items-center gap-6 text-[13px] font-medium text-[#475569]">
          <button
            onClick={() => onChangeTab('overview')}
            className={`whitespace-nowrap transition-colors ${
              currentTab === 'overview'
                ? 'text-[#0D5C63] font-bold underline underline-offset-8 decoration-2'
                : 'hover:text-[#0F172A]'
            }`}
          >
            Home
          </button>
          <button
            onClick={() => onChangeTab('tools')}
            className={`whitespace-nowrap transition-colors ${
              currentTab === 'tools'
                ? 'text-[#0D5C63] font-bold underline underline-offset-8 decoration-2'
                : 'hover:text-[#0F172A]'
            }`}
          >
            Split Bills & Tools
          </button>
          <button
            onClick={() => onChangeTab('budgets')}
            className={`whitespace-nowrap transition-colors ${
              currentTab === 'budgets'
                ? 'text-[#0D5C63] font-bold underline underline-offset-8 decoration-2'
                : 'hover:text-[#0F172A]'
            }`}
          >
            Campus Envelopes
          </button>
          <button
            onClick={() => onChangeTab('goals')}
            className={`whitespace-nowrap transition-colors ${
              currentTab === 'goals'
                ? 'text-[#0D5C63] font-bold underline underline-offset-8 decoration-2'
                : 'hover:text-[#0F172A]'
            }`}
          >
            Savings Stash
          </button>
        </nav>

        {/* Zone 3: Actions + Mobile Canvas Switcher + Student Profile Trigger */}
        <div className="flex items-center gap-2 shrink-0">
          {onOpenCategoryManager && (
            <button
              onClick={onOpenCategoryManager}
              className="hidden sm:flex h-[36px] px-2.5 rounded-[10px] text-[12px] font-semibold bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#CBD5E1] text-[#475569] items-center gap-1.5 transition-colors cursor-pointer"
              title="Category Control Center"
            >
              <Sliders className="w-3.5 h-3.5 text-[#0D5C63]" />
              <span>Categories</span>
            </button>
          )}

          <button
            onClick={onToggleDeviceFrame}
            className="h-[36px] px-2.5 rounded-[10px] text-[12px] font-medium bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#475569] flex items-center gap-1.5 transition-colors cursor-pointer"
            title={isDeviceFrame ? 'Switch to Full Width View' : 'Switch to 390x844 Mobile Frame'}
          >
            {isDeviceFrame ? (
              <>
                <Monitor className="w-4 h-4 text-[#0D5C63]" />
                <span className="hidden sm:inline">Desktop View</span>
              </>
            ) : (
              <>
                <Smartphone className="w-4 h-4 text-[#0D5C63]" />
                <span className="hidden sm:inline">Phone Frame</span>
              </>
            )}
          </button>

          <button
            onClick={onResetData}
            className="w-9 h-9 rounded-[10px] flex items-center justify-center text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-colors cursor-pointer"
            title="Reset Student Demo Data to Zero"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            onClick={onOpenAddModal}
            className="h-[36px] px-3.5 rounded-[10px] bg-[#0D5C63] hover:bg-[#094045] text-white text-[13px] font-semibold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span className="whitespace-nowrap">Add Spend</span>
          </button>

          {/* In-App Mobile Install Button */}
          <PWAInstallButton className="hidden sm:flex" />

          {/* Student Avatar & Personalization Trigger */}
          {currentUser && onOpenPersonalization && (
            <button
              onClick={onOpenPersonalization}
              className="h-[36px] pl-1.5 pr-2.5 rounded-full bg-[#ECFDF5] hover:bg-[#D1FAE5] border border-[#10B981]/30 flex items-center gap-1.5 transition-all cursor-pointer group"
              title="Personalization, Daily Limits & Profile"
            >
              <span className="w-6 h-6 rounded-full bg-white flex items-center justify-center text-sm shadow-2xs group-hover:scale-105 transition-transform">
                {currentUser.avatar || '🎓'}
              </span>
              <span className="text-[12px] font-bold text-[#0D5C63] hidden md:inline truncate max-w-[90px]">
                {currentUser.name.split(' ')[0]}
              </span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
