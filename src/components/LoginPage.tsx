import React, { useState } from 'react';
import { signInWithPopup } from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebase';
import {
  Sparkles,
  ShieldCheck,
  Gauge,
  PieChart,
  Cloud,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';

interface LoginPageProps {
  initialError?: string | null;
}

export const LoginPage: React.FC<LoginPageProps> = ({ initialError = null }) => {
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string>(initialError || '');

  const handleGoogleSignIn = async () => {
    setAuthError('');
    setIsSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: unknown) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code)
          : '';

      if (code === 'auth/popup-closed-by-user') {
        setAuthError('Sign-in popup was closed before completing. Please try again.');
      } else if (code === 'auth/popup-blocked') {
        setAuthError(
          'Your browser blocked the Google Sign-In popup. Please allow popups for this site and try again.'
        );
      } else if (code === 'auth/network-request-failed') {
        setAuthError('Network error while connecting to Google Sign-In. Check your connection.');
      } else {
        setAuthError(
          err instanceof Error && err.message
            ? err.message
            : 'Unable to sign in with Google right now. Please try again.'
        );
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-center items-center py-8 px-4">
      {/* Brand Header */}
      <div className="text-center mb-6 max-w-md">
        <div className="w-14 h-14 mx-auto mb-3 rounded-[18px] bg-[#0D5C63] text-white flex items-center justify-center font-bold text-2xl shadow-card-level-2 select-none">
          ₹
        </div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ECFDF5] border border-[#10B981]/20 text-[#0D5C63] text-[12px] font-bold mb-2">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Personal & Student Money Toolkit</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
          Welcome to RupeeFlow
        </h1>
        <p className="text-[13px] text-[#64748B] mt-1.5 leading-relaxed">
          Track every rupee with a clean ₹0 baseline, daily spending pace controls, custom categories, and cloud sync across all your devices.
        </p>
      </div>

      {/* Main Public Sign-In Card */}
      <div className="w-full max-w-md bg-white rounded-[24px] border border-[#E2E8F0] shadow-card-level-2 overflow-hidden p-6 sm:p-7 space-y-5">
        {authError && (
          <div
            role="alert"
            className="p-3.5 rounded-[14px] bg-[#FEF2F2] border border-[#EF4444]/25 text-[#EF4444] text-[12px] font-medium flex items-start gap-2.5"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{authError}</span>
          </div>
        )}

        {/* Feature Highlights */}
        <div className="space-y-2.5">
          <div className="p-3 rounded-[14px] bg-[#F8FAFC] border border-[#E2E8F0] flex items-center gap-3">
            <div className="w-9 h-9 rounded-[10px] bg-[#ECFDF5] text-[#0D5C63] flex items-center justify-center shrink-0">
              <Gauge className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[13px] font-bold text-[#0F172A] block">
                Daily Spending Pace & Custom Caps
              </span>
              <span className="text-[11px] text-[#64748B]">
                Exact integer-paise safe daily limits or your own fixed daily cap
              </span>
            </div>
          </div>

          <div className="p-3 rounded-[14px] bg-[#F8FAFC] border border-[#E2E8F0] flex items-center gap-3">
            <div className="w-9 h-9 rounded-[10px] bg-[#FFFBEB] text-[#D97706] flex items-center justify-center shrink-0">
              <PieChart className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[13px] font-bold text-[#0F172A] block">
                Live Category Breakdown & Envelopes
              </span>
              <span className="text-[11px] text-[#64748B]">
                Starts cleanly at ₹0 and updates dynamically as you log entries
              </span>
            </div>
          </div>

          <div className="p-3 rounded-[14px] bg-[#F8FAFC] border border-[#E2E8F0] flex items-center gap-3">
            <div className="w-9 h-9 rounded-[10px] bg-[#ECFDF5] text-[#10B981] flex items-center justify-center shrink-0">
              <Cloud className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[13px] font-bold text-[#0F172A] block">
                Private Cloud Sync
              </span>
              <span className="text-[11px] text-[#64748B]">
                Your wallets, goals, and ledger stay isolated to your account
              </span>
            </div>
          </div>
        </div>

        {/* Google Sign-In CTA */}
        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={isSigningIn}
          className="w-full h-[50px] rounded-[14px] bg-[#0D5C63] hover:bg-[#094045] disabled:opacity-70 text-white font-bold text-[14px] flex items-center justify-center gap-3 shadow-sm cursor-pointer transition-all"
        >
          {isSigningIn ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Signing in with Google...</span>
            </>
          ) : (
            <>
              <span className="w-6 h-6 rounded-full bg-white flex items-center justify-center shrink-0">
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                  />
                </svg>
              </span>
              <span>Continue with Google</span>
            </>
          )}
        </button>

        <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#64748B] pt-1">
          <ShieldCheck className="w-3.5 h-3.5 text-[#10B981]" />
          <span>Publicly accessible · Protected by Firebase Authentication</span>
        </div>
      </div>

      {/* In-App Mobile Install Banner */}
      <div className="mt-6 w-full max-w-md">
        <PWAInstallButton variant="card" />
      </div>
    </div>
  );
};
