/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { onAuthStateChanged, signOut, type User as FirebaseUser } from 'firebase/auth';
import {
  Wallet,
  Transaction,
  BudgetCategory,
  SavingsGoal,
  CampusDue,
  BillSplit,
  TransactionType,
  UserProfile,
} from './types';
import {
  INITIAL_WALLETS,
  INITIAL_CATEGORIES,
  INITIAL_TRANSACTIONS,
  INITIAL_GOALS,
  INITIAL_CAMPUS_DUES,
  INITIAL_BILL_SPLITS,
} from './data/initialData';
import { auth } from './lib/firebase';
import {
  ensureUserInitialized,
  subscribeUserData,
  saveUserProfileDoc,
  recordTransactionAtomic,
  transferFundsAtomic,
  saveWalletsBatch,
  addCategoryDoc,
  updateCategoryDoc,
  updateCategoryBudgetDoc,
  resetCategorySpendDoc,
  deleteCategoryDoc,
  addGoalDoc,
  depositToGoalAtomic,
  addDueDoc,
  settleDueAtomic,
  addSplitDoc,
  settleSplitMemberAtomic,
  resetLedgerToZeroAtomic,
} from './lib/firestoreService';
import { calculatePaceApi, validateTransactionApi } from './lib/apiClient';
import { LoginPage } from './components/LoginPage';
import { TopBar } from './components/TopBar';
import { BottomNavBar, NavTab } from './components/BottomNavBar';
import { OverviewView } from './components/OverviewView';
import { ToolsView } from './components/ToolsView';
import { BudgetsView } from './components/BudgetsView';
import { GoalsView } from './components/GoalsView';
import { TransactionModal } from './components/TransactionModal';
import { WalletSetupModal } from './components/WalletSetupModal';
import { TransferModal } from './components/TransferModal';
import { CategoryManagerModal } from './components/CategoryManagerModal';
import { PersonalizationModal } from './components/PersonalizationModal';
import { Wifi, Battery, Signal, Loader2, AlertCircle, X } from 'lucide-react';

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [isInitializingCloud, setIsInitializingCloud] = useState(false);
  const [authBannerError, setAuthBannerError] = useState<string | null>(null);
  const [statusError, setStatusError] = useState<string | null>(null);

  // Authenticated User Profile & Firestore-persisted ledger state (starts at ₹0 baseline)
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [wallets, setWallets] = useState<Wallet[]>(INITIAL_WALLETS);
  const [categories, setCategories] = useState<BudgetCategory[]>(INITIAL_CATEGORIES);
  const [transactions, setTransactions] = useState<Transaction[]>(INITIAL_TRANSACTIONS);
  const [goals, setGoals] = useState<SavingsGoal[]>(INITIAL_GOALS);
  const [campusDues, setCampusDues] = useState<CampusDue[]>(INITIAL_CAMPUS_DUES);
  const [billSplits, setBillSplits] = useState<BillSplit[]>(INITIAL_BILL_SPLITS);
  const [serverDaysUntilAllowance, setServerDaysUntilAllowance] = useState<number | undefined>(
    undefined
  );

  // Navigation & UI state
  const [currentTab, setCurrentTab] = useState<NavTab>('overview');
  const [selectedWalletId, setSelectedWalletId] = useState<string>('all');
  const [isDeviceFrame, setIsDeviceFrame] = useState<boolean>(false);

  // Modals state
  const [isAddTxOpen, setIsAddTxOpen] = useState(false);
  const [modalDefaultType, setModalDefaultType] = useState<TransactionType>('expense');
  const [isAllocationOpen, setIsAllocationOpen] = useState(false);
  const [isTransferOpen, setIsTransferOpen] = useState(false);
  const [isPersonalizationOpen, setIsPersonalizationOpen] = useState(false);
  const [isCategoryManagerOpen, setIsCategoryManagerOpen] = useState(false);

  // Subscribe to Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      if (!user) {
        setCurrentUser(null);
        setWallets(INITIAL_WALLETS);
        setCategories(INITIAL_CATEGORIES);
        setTransactions(INITIAL_TRANSACTIONS);
        setGoals(INITIAL_GOALS);
        setCampusDues(INITIAL_CAMPUS_DUES);
        setBillSplits(INITIAL_BILL_SPLITS);
        setIsInitializingCloud(false);
      }
    });
    return unsubscribe;
  }, []);

  // Initialize new user doc (₹0 baseline) and attach scoped Firestore listeners
  useEffect(() => {
    if (!authReady || !firebaseUser) return;

    let active = true;
    let unsubscribeData: (() => void) | null = null;
    setIsInitializingCloud(true);
    setAuthBannerError(null);

    ensureUserInitialized(firebaseUser)
      .then((profile) => {
        if (!active) return;
        setCurrentUser(profile);
        unsubscribeData = subscribeUserData(firebaseUser.uid, {
          onProfile: (p) => setCurrentUser(p),
          onWallets: (w) => setWallets(w.length > 0 ? w : INITIAL_WALLETS),
          onCategories: (c) => setCategories(c),
          onTransactions: (t) => setTransactions(t),
          onGoals: (g) => setGoals(g),
          onDues: (d) => setCampusDues(d),
          onSplits: (s) => setBillSplits(s),
          onError: (msg) => setStatusError(msg),
        });
      })
      .catch((err: unknown) => {
        if (!active) return;
        setAuthBannerError(
          err instanceof Error
            ? 'Could not load your cloud ledger. Please try signing in again.'
            : 'Unable to initialize your account.'
        );
      })
      .finally(() => {
        if (active) setIsInitializingCloud(false);
      });

    return () => {
      active = false;
      if (unsubscribeData) unsubscribeData();
    };
  }, [authReady, firebaseUser]);

  // Sync authoritative integer-paise daily pace countdown via Express backend
  const totalLiquid = wallets.reduce((sum, w) => sum + w.balance, 0);
  const todayDateStr = new Date().toDateString();
  const todaySpent = transactions
    .filter((tx) => new Date(tx.date).toDateString() === todayDateStr && tx.type === 'expense')
    .reduce((sum, tx) => sum + tx.amount, 0);

  useEffect(() => {
    if (!firebaseUser || !currentUser) return;
    let cancelled = false;
    calculatePaceApi({
      availableBalanceRupees: totalLiquid,
      todaySpentRupees: todaySpent,
      allowanceDayOfMonth: currentUser.allowanceDayOfMonth,
      limitMode: currentUser.dailySpendingLimitMode,
      customDailyLimitRupees: currentUser.customDailyLimit,
    })
      .then((pace) => {
        if (!cancelled) {
          setServerDaysUntilAllowance(pace.daysUntilNextAllowance);
        }
      })
      .catch(() => {
        // Fallback smoothly to client-side integer-paise calculation if offline
      });
    return () => {
      cancelled = true;
    };
  }, [
    firebaseUser,
    currentUser?.allowanceDayOfMonth,
    currentUser?.dailySpendingLimitMode,
    currentUser?.customDailyLimit,
    totalLiquid,
    todaySpent,
  ]);

  const reportError = useCallback((err: unknown, fallbackMessage: string) => {
    const raw = err instanceof Error ? err.message : fallbackMessage;
    let clean = raw;
    try {
      const parsed = JSON.parse(raw) as { error?: string };
      if (parsed && parsed.error) clean = parsed.error;
    } catch {
      // Plain error message
    }
    setStatusError(clean || fallbackMessage);
  }, []);

  // Handle new transaction via backend validation + atomic Firestore batch
  const handleAddTransaction = async (txData: Omit<Transaction, 'id'>) => {
    if (!firebaseUser) return;
    try {
      let finalTx = { ...txData };
      try {
        const validation = await validateTransactionApi({
          title: txData.title,
          amount: txData.amount,
          type: txData.type,
          category: txData.category,
          walletId: txData.walletId,
          note: txData.note,
          existingTransactions: transactions,
        });
        finalTx = {
          ...finalTx,
          title: validation.normalizedTitle,
          amount: validation.amountRupees,
          isDuplicate: txData.isDuplicate || validation.isDuplicate,
        };
      } catch (apiErr) {
        // If backend validation rejected the payload (e.g. invalid amount), surface error and abort
        if (apiErr instanceof Error && !apiErr.message.includes('Failed to fetch')) {
          throw apiErr;
        }
      }
      await recordTransactionAtomic(firebaseUser.uid, finalTx, wallets, categories);
    } catch (err) {
      reportError(err, 'Could not save transaction.');
    }
  };

  const handleAddCategory = async (newCat: BudgetCategory) => {
    if (!firebaseUser) return;
    try {
      await addCategoryDoc(firebaseUser.uid, newCat);
    } catch (err) {
      reportError(err, 'Could not create category.');
    }
  };

  const handleUpdateCategory = async (updatedCat: BudgetCategory) => {
    if (!firebaseUser) return;
    try {
      await updateCategoryDoc(firebaseUser.uid, updatedCat);
    } catch (err) {
      reportError(err, 'Could not update category.');
    }
  };

  const handleUpdateCategoryBudget = async (key: string, newAllocated: number) => {
    if (!firebaseUser) return;
    try {
      await updateCategoryBudgetDoc(firebaseUser.uid, key, newAllocated);
    } catch (err) {
      reportError(err, 'Could not update category budget.');
    }
  };

  const handleDeleteCategory = async (catKey: string) => {
    if (!firebaseUser) return;
    try {
      await deleteCategoryDoc(firebaseUser.uid, catKey);
    } catch (err) {
      reportError(err, 'Could not delete category.');
    }
  };

  const handleResetCategorySpend = async (catKey: string) => {
    if (!firebaseUser) return;
    try {
      await resetCategorySpendDoc(firebaseUser.uid, catKey);
    } catch (err) {
      reportError(err, 'Could not reset category spend.');
    }
  };

  const handleTransfer = async (fromId: string, toId: string, amount: number) => {
    if (!firebaseUser) return;
    const fromWallet = wallets.find((w) => w.id === fromId);
    const toWallet = wallets.find((w) => w.id === toId);
    if (!fromWallet || !toWallet) return;
    try {
      await transferFundsAtomic(firebaseUser.uid, fromWallet, toWallet, amount);
    } catch (err) {
      reportError(err, 'Could not complete wallet transfer.');
    }
  };

  const handleSaveWallets = async (nextWallets: Wallet[]) => {
    if (!firebaseUser) return;
    try {
      await saveWalletsBatch(firebaseUser.uid, nextWallets);
    } catch (err) {
      reportError(err, 'Could not update wallets.');
    }
  };

  const handleSettleDebt = async (splitId: string, memberId: string, amount: number) => {
    if (!firebaseUser) return;
    const split = billSplits.find((s) => s.id === splitId);
    if (!split) return;
    try {
      await settleSplitMemberAtomic(
        firebaseUser.uid,
        split,
        memberId,
        amount,
        wallets,
        categories
      );
    } catch (err) {
      reportError(err, 'Could not settle split payment.');
    }
  };

  const handleSettleDue = async (dueId: string) => {
    if (!firebaseUser) return;
    const due = campusDues.find((d) => d.id === dueId);
    if (!due) return;
    try {
      await settleDueAtomic(firebaseUser.uid, due, wallets, categories);
    } catch (err) {
      reportError(err, 'Could not mark due as settled.');
    }
  };

  const handleDepositToGoal = async (goalId: string, amount: number) => {
    if (!firebaseUser) return;
    const targetGoal = goals.find((g) => g.id === goalId);
    if (!targetGoal) return;
    try {
      await depositToGoalAtomic(firebaseUser.uid, targetGoal, amount, wallets[0]);
    } catch (err) {
      reportError(err, 'Could not deposit to goal.');
    }
  };

  const handleResetData = async () => {
    if (!firebaseUser) return;
    try {
      await resetLedgerToZeroAtomic(
        firebaseUser.uid,
        wallets,
        categories,
        transactions,
        goals,
        campusDues,
        billSplits
      );
      setSelectedWalletId('all');
    } catch (err) {
      reportError(err, 'Could not reset ledger to zero.');
    }
  };

  const handleLogout = async () => {
    try {
      setIsPersonalizationOpen(false);
      await signOut(auth);
    } catch (err) {
      reportError(err, 'Could not sign out.');
    }
  };

  const handleUpdateUser = async (updatedUser: UserProfile) => {
    if (!firebaseUser) return;
    try {
      setCurrentUser(updatedUser);
      await saveUserProfileDoc(firebaseUser.uid, updatedUser);
    } catch (err) {
      reportError(err, 'Could not save preferences.');
    }
  };

  const pendingDuesTotal = campusDues
    .filter((d) => d.status === 'pending' && !d.isCredit)
    .reduce((sum, d) => sum + d.amount, 0);

  // Loading state while verifying session & booting Firestore
  if (!authReady || (firebaseUser && isInitializingCloud && !currentUser)) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-4">
        <div className="w-12 h-12 rounded-[14px] bg-[#0D5C63] text-white flex items-center justify-center font-bold text-xl mb-3 shadow-card-level-1">
          ₹
        </div>
        <div className="flex items-center gap-2 text-[14px] font-semibold text-[#0F172A]">
          <Loader2 className="w-4 h-4 animate-spin text-[#0D5C63]" />
          <span>Loading your RupeeFlow workspace...</span>
        </div>
      </div>
    );
  }

  // Unauthenticated state: Public Google Sign-In screen
  if (!firebaseUser || !currentUser) {
    return <LoginPage initialError={authBannerError} />;
  }

  // Render tab content
  const renderTabContent = () => {
    switch (currentTab) {
      case 'overview':
        return (
          <OverviewView
            wallets={wallets}
            transactions={transactions}
            categories={categories}
            selectedWalletId={selectedWalletId}
            onSelectWallet={setSelectedWalletId}
            onOpenAddExpense={() => {
              setModalDefaultType('expense');
              setIsAddTxOpen(true);
            }}
            onOpenAddIncome={() => {
              setModalDefaultType('income');
              setIsAddTxOpen(true);
            }}
            onOpenTransferModal={() => setIsTransferOpen(true)}
            onOpenSplitTool={() => setCurrentTab('tools')}
            onOpenSimulator={() => setCurrentTab('tools')}
            onNavigateToBudgets={() => setCurrentTab('budgets')}
            pendingDuesTotal={pendingDuesTotal}
            currentUser={currentUser}
            daysUntilAllowance={serverDaysUntilAllowance}
            onOpenPersonalization={() => setIsPersonalizationOpen(true)}
          />
        );
      case 'tools':
        return (
          <ToolsView
            totalLiquidBalance={totalLiquid}
            pendingDuesTotal={pendingDuesTotal}
            splits={billSplits}
            dues={campusDues}
            onAddSplit={async (newSplit: BillSplit) => {
              try {
                await addSplitDoc(firebaseUser.uid, newSplit);
              } catch (err) {
                reportError(err, 'Could not save shared bill.');
              }
            }}
            onSettleDebt={handleSettleDebt}
            onAddDue={async (newDue: CampusDue) => {
              try {
                await addDueDoc(firebaseUser.uid, newDue);
              } catch (err) {
                reportError(err, 'Could not schedule due.');
              }
            }}
            onSettleDue={handleSettleDue}
            onLogPurchaseAsExpense={(title: string, amount: number) => {
              const now = new Date();
              const time = now.toLocaleTimeString('en-IN', {
                hour: 'numeric',
                minute: '2-digit',
                hour12: true,
              });
              void handleAddTransaction({
                title,
                amount,
                type: 'expense',
                category: 'canteen',
                walletId: wallets[0]?.id || 'w-1',
                date: now.toISOString(),
                time,
              });
            }}
          />
        );
      case 'budgets':
        return (
          <BudgetsView
            categories={categories}
            onUpdateCategory={handleUpdateCategoryBudget}
            onOpenAddExpense={() => {
              setModalDefaultType('expense');
              setIsAddTxOpen(true);
            }}
            onOpenCategoryManager={() => setIsCategoryManagerOpen(true)}
          />
        );
      case 'goals':
        return (
          <GoalsView
            goals={goals}
            onAddGoal={async (g) => {
              try {
                await addGoalDoc(firebaseUser.uid, g);
              } catch (err) {
                reportError(err, 'Could not create savings goal.');
              }
            }}
            onDepositToGoal={handleDepositToGoal}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col">
      {/* Top Bar with 3-Zone Contract + User Avatar & Controls */}
      <TopBar
        currentTab={currentTab}
        onChangeTab={setCurrentTab}
        onOpenAddModal={() => {
          setModalDefaultType('expense');
          setIsAddTxOpen(true);
        }}
        onResetData={handleResetData}
        isDeviceFrame={isDeviceFrame}
        onToggleDeviceFrame={() => setIsDeviceFrame(!isDeviceFrame)}
        currentUser={currentUser}
        onOpenPersonalization={() => setIsPersonalizationOpen(true)}
        onOpenCategoryManager={() => setIsCategoryManagerOpen(true)}
      />

      {/* Non-blocking API / Sync Error Banner */}
      {statusError && (
        <div className="max-w-4xl w-full mx-auto px-4 pt-3">
          <div
            role="alert"
            className="p-3 rounded-[14px] bg-[#FEF2F2] border border-[#EF4444]/30 text-[#B91C1C] text-[12px] font-medium flex items-center justify-between gap-2"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{statusError}</span>
            </div>
            <button
              type="button"
              onClick={() => setStatusError(null)}
              className="p-1 rounded-full hover:bg-[#FEE2E2] cursor-pointer"
              aria-label="Dismiss error"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      {isDeviceFrame ? (
        <main className="flex-1 flex items-center justify-center py-6 px-4">
          <div className="w-[390px] h-[844px] bg-[#F8FAFC] rounded-[48px] shadow-sheet-level-3 border-[10px] border-slate-900 overflow-hidden flex flex-col relative">
            <div className="h-10 bg-slate-900 px-6 flex items-center justify-between text-white text-[12px] shrink-0 select-none">
              <span className="font-semibold text-[13px]">9:41</span>
              <div className="w-20 h-4 bg-black rounded-full" />
              <div className="flex items-center gap-1.5 text-white/90">
                <Signal className="w-3.5 h-3.5" />
                <Wifi className="w-3.5 h-3.5" />
                <Battery className="w-4 h-4" />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 pb-24 no-scrollbar">
              {renderTabContent()}
            </div>

            <BottomNavBar
              currentTab={currentTab}
              onChangeTab={setCurrentTab}
              onOpenQuickAdd={() => {
                setModalDefaultType('expense');
                setIsAddTxOpen(true);
              }}
            />

            <div className="h-4 bg-white/95 flex items-center justify-center shrink-0">
              <div className="w-32 h-1 bg-slate-400 rounded-full" />
            </div>
          </div>
        </main>
      ) : (
        <main className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6 pb-24">
          {renderTabContent()}
        </main>
      )}

      {!isDeviceFrame && (
        <BottomNavBar
          currentTab={currentTab}
          onChangeTab={setCurrentTab}
          onOpenQuickAdd={() => {
            setModalDefaultType('expense');
            setIsAddTxOpen(true);
          }}
        />
      )}

      {/* Global Modals */}
      <TransactionModal
        isOpen={isAddTxOpen}
        onClose={() => setIsAddTxOpen(false)}
        wallets={wallets}
        existingTransactions={transactions}
        defaultType={modalDefaultType}
        onAddTransaction={handleAddTransaction}
        availableCategories={categories}
      />

      <WalletSetupModal
        isOpen={isAllocationOpen}
        onClose={() => setIsAllocationOpen(false)}
        wallets={wallets}
        onSaveWallets={handleSaveWallets}
      />

      <TransferModal
        isOpen={isTransferOpen}
        onClose={() => setIsTransferOpen(false)}
        wallets={wallets}
        onTransfer={handleTransfer}
      />

      <CategoryManagerModal
        isOpen={isCategoryManagerOpen}
        onClose={() => setIsCategoryManagerOpen(false)}
        categories={categories}
        onAddCategory={handleAddCategory}
        onUpdateCategory={handleUpdateCategory}
        onDeleteCategory={handleDeleteCategory}
        onResetCategorySpend={handleResetCategorySpend}
      />

      <PersonalizationModal
        isOpen={isPersonalizationOpen}
        onClose={() => setIsPersonalizationOpen(false)}
        currentUser={currentUser}
        onUpdateUser={handleUpdateUser}
        onLogout={handleLogout}
        onOpenCategoryManager={() => setIsCategoryManagerOpen(true)}
        onResetData={handleResetData}
      />
    </div>
  );
}
