import React, { useState } from 'react';
import { usePWAInstall } from '../utils/usePWAInstall';
import { Download, Smartphone, X, CheckCircle2, Share, PlusSquare } from 'lucide-react';

interface PWAInstallButtonProps {
  className?: string;
  variant?: 'compact' | 'prominent' | 'card';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  className = '',
  variant = 'compact',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSModal, setShowIOSModal] = useState(false);

  // If already running inside standalone PWA mode, hide install button
  if (isInstalled) {
    return null;
  }

  // Handle click for Android / Chrome / Desktop vs iOS Safari
  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowIOSModal(true);
    }
  };

  if (variant === 'card') {
    return (
      <>
        <div className={`p-4 rounded-[18px] bg-gradient-to-r from-[#0D5C63]/10 via-[#0D5C63]/5 to-[#ECFDF5] border border-[#0D5C63]/20 flex items-center justify-between ${className}`}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-[12px] bg-[#0D5C63] text-white flex items-center justify-center font-bold text-lg shadow-xs">
              ₹
            </div>
            <div>
              <span className="text-[13px] font-bold text-[#0F172A] block leading-tight">
                Install RupeeFlow App
              </span>
              <span className="text-[11px] text-[#64748B]">
                Fast launch from your home screen with offline ledger
              </span>
            </div>
          </div>

          <button
            onClick={handleClick}
            className="h-[36px] px-3.5 rounded-[10px] bg-[#0D5C63] hover:bg-[#094045] text-white text-[12px] font-bold flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Install</span>
          </button>
        </div>

        {/* Guided iOS / Browser installation modal */}
        {showIOSModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="w-full max-w-sm rounded-[22px] bg-white p-6 shadow-xl border border-[#E2E8F0]">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Smartphone className="w-5 h-5 text-[#0D5C63]" />
                  <h3 className="text-[16px] font-bold text-[#0F172A]">
                    Install on Your Phone
                  </h3>
                </div>
                <button
                  onClick={() => setShowIOSModal(false)}
                  className="w-7 h-7 rounded-full flex items-center justify-center text-[#64748B] hover:bg-[#F1F5F9] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3 text-[13px] text-[#475569]">
                <div className="p-3 rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0] flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-[#0D5C63] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </span>
                  <span>
                    Tap the <strong>Share</strong> button <Share className="w-3.5 h-3.5 inline mx-1 text-[#0D5C63]" /> in your browser toolbar (Safari or Chrome).
                  </span>
                </div>

                <div className="p-3 rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0] flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-[#0D5C63] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                    2
                  </span>
                  <span>
                    Scroll and tap <strong>Add to Home Screen</strong> <PlusSquare className="w-3.5 h-3.5 inline mx-1 text-[#0D5C63]" />.
                  </span>
                </div>

                <div className="p-3 rounded-[12px] bg-[#ECFDF5] border border-[#10B981]/25 flex items-start gap-2.5 text-[#065F46]">
                  <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
                  <span className="text-[12px]">
                    RupeeFlow will appear on your home screen like a regular native app without browser bars!
                  </span>
                </div>
              </div>

              <button
                onClick={() => setShowIOSModal(false)}
                className="mt-5 w-full h-[40px] rounded-[12px] bg-[#0D5C63] text-white text-[13px] font-bold hover:bg-[#094045] transition-all cursor-pointer"
              >
                Got It
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  // Compact header button
  return (
    <>
      <button
        onClick={handleClick}
        className={`h-[36px] px-3 rounded-[10px] bg-[#ECFDF5] hover:bg-[#D1FAE5] border border-[#10B981]/30 text-[#0D5C63] text-[12px] font-bold flex items-center gap-1.5 transition-all shadow-2xs cursor-pointer ${className}`}
        title="Install RupeeFlow as a mobile app on your home screen"
      >
        <Download className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">Install App</span>
      </button>

      {/* Guided iOS / Browser modal */}
      {showIOSModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-sm rounded-[22px] bg-white p-6 shadow-xl border border-[#E2E8F0]">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Smartphone className="w-5 h-5 text-[#0D5C63]" />
                <h3 className="text-[16px] font-bold text-[#0F172A]">
                  Install on Your Phone
                </h3>
              </div>
              <button
                onClick={() => setShowIOSModal(false)}
                className="w-7 h-7 rounded-full flex items-center justify-center text-[#64748B] hover:bg-[#F1F5F9] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-[13px] text-[#475569]">
              <div className="p-3 rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0] flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-[#0D5C63] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                  1
                </span>
                <span>
                  Tap the <strong>Share</strong> button <Share className="w-3.5 h-3.5 inline mx-1 text-[#0D5C63]" /> in your browser toolbar (Safari or Chrome).
                </span>
              </div>

              <div className="p-3 rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0] flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-[#0D5C63] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                  2
                </span>
                <span>
                  Scroll and select <strong>Add to Home Screen</strong> <PlusSquare className="w-3.5 h-3.5 inline mx-1 text-[#0D5C63]" />.
                </span>
              </div>

              <div className="p-3 rounded-[12px] bg-[#ECFDF5] border border-[#10B981]/25 flex items-start gap-2.5 text-[#065F46]">
                <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
                <span className="text-[12px]">
                  RupeeFlow will appear right on your home screen like a regular native mobile app!
                </span>
              </div>
            </div>

            <button
              onClick={() => setShowIOSModal(false)}
              className="mt-5 w-full h-[40px] rounded-[12px] bg-[#0D5C63] text-white text-[13px] font-bold hover:bg-[#094045] transition-all cursor-pointer"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </>
  );
};
