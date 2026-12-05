/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { User as FirebaseUser } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { INITIAL_CATEGORIES, INITIAL_WALLETS } from '../data/initialData';
import type {
  BillSplit,
  BudgetCategory,
  CampusDue,
  SavingsGoal,
  Transaction,
  UserProfile,
  Wallet,
} from '../types';
import { db, handleFirestoreError, OperationType } from './firebase';

function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 128);
  return cleaned || `id_${Date.now()}`;
}

function clampStr(raw: string, maxLen: number, fallback: string = ''): string {
  const trimmed = String(raw ?? '').trim();
  if (!trimmed) return fallback;
  return trimmed.slice(0, maxLen);
}

/**
 * Ensures an authenticated user has their Firestore profile and zero-baseline
 * wallets and categories initialized atomically on first sign-in.
 */
export async function ensureUserInitialized(firebaseUser: FirebaseUser): Promise<UserProfile> {
  const uid = firebaseUser.uid;
  const userRef = doc(db, 'users', uid);

  try {
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      const data = snap.data();
      return {
        id: uid,
        name: String(data.name || firebaseUser.displayName || 'RupeeFlow User'),
        email: String(data.email || firebaseUser.email || ''),
        avatar: String(data.avatar || '🎓'),
        monthlyAllowance: Number(data.monthlyAllowance ?? 0),
        dailySpendingLimitMode:
          data.dailySpendingLimitMode === 'custom' ? 'custom' : 'auto',
        customDailyLimit: Number(data.customDailyLimit ?? 250),
        allowanceDayOfMonth: Number(data.allowanceDayOfMonth ?? 1),
        alertThresholdPercent: Number(data.alertThresholdPercent ?? 90),
      };
    }

    const email = clampStr(firebaseUser.email || '', 160);
    const defaultName = clampStr(
      firebaseUser.displayName || email.split('@')[0] || 'RupeeFlow User',
      80,
      'RupeeFlow User'
    );

    const newProfile: UserProfile = {
      id: uid,
      name: defaultName,
      email,
      avatar: '🎓',
      monthlyAllowance: 0,
      dailySpendingLimitMode: 'auto',
      customDailyLimit: 250,
      allowanceDayOfMonth: 1,
      alertThresholdPercent: 90,
    };

    const batch = writeBatch(db);
    batch.set(userRef, {
      uid,
      name: newProfile.name,
      email: newProfile.email,
      avatar: newProfile.avatar,
      monthlyAllowance: newProfile.monthlyAllowance,
      dailySpendingLimitMode: newProfile.dailySpendingLimitMode,
      customDailyLimit: newProfile.customDailyLimit,
      allowanceDayOfMonth: newProfile.allowanceDayOfMonth,
      alertThresholdPercent: newProfile.alertThresholdPercent,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    for (const w of INITIAL_WALLETS) {
      const walletRef = doc(db, 'users', uid, 'wallets', w.id);
      batch.set(walletRef, {
        id: w.id,
        ownerId: uid,
        name: clampStr(w.name, 80, 'Account'),
        type: w.type,
        accountNumber: clampStr(w.accountNumber || '', 64),
        balance: 0,
        initialAllocation: 0,
        icon: clampStr(w.icon, 40, 'Wallet'),
        badgeText: clampStr(w.badgeText, 40, 'Account'),
        isOnline: Boolean(w.isOnline ?? true),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const c of INITIAL_CATEGORIES) {
      const catRef = doc(db, 'users', uid, 'categories', c.key);
      batch.set(catRef, {
        key: c.key,
        ownerId: uid,
        name: clampStr(c.name, 80, 'Category'),
        allocated: 0,
        spent: 0,
        icon: clampStr(c.icon, 40, 'Tag'),
        color: clampStr(c.color, 20, '#0D5C63'),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
    return newProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${uid}`);
  }
}

export interface UserDataCallbacks {
  onProfile: (profile: UserProfile) => void;
  onWallets: (wallets: Wallet[]) => void;
  onCategories: (categories: BudgetCategory[]) => void;
  onTransactions: (transactions: Transaction[]) => void;
  onGoals: (goals: SavingsGoal[]) => void;
  onDues: (dues: CampusDue[]) => void;
  onSplits: (splits: BillSplit[]) => void;
  onError: (message: string) => void;
}

export function subscribeUserData(uid: string, cb: UserDataCallbacks): Unsubscribe {
  const unsubscribers: Unsubscribe[] = [];

  unsubscribers.push(
    onSnapshot(
      doc(db, 'users', uid),
      (snap) => {
        if (!snap.exists()) return;
        const d = snap.data();
        cb.onProfile({
          id: uid,
          name: String(d.name || 'RupeeFlow User'),
          email: String(d.email || ''),
          avatar: String(d.avatar || '🎓'),
          monthlyAllowance: Number(d.monthlyAllowance ?? 0),
          dailySpendingLimitMode: d.dailySpendingLimitMode === 'custom' ? 'custom' : 'auto',
          customDailyLimit: Number(d.customDailyLimit ?? 250),
          allowanceDayOfMonth: Number(d.allowanceDayOfMonth ?? 1),
          alertThresholdPercent: Number(d.alertThresholdPercent ?? 90),
        });
      },
      (err) => cb.onError(`Unable to sync profile: ${err.message}`)
    )
  );

  const walletsQuery = query(
    collection(db, 'users', uid, 'wallets'),
    where('ownerId', '==', uid),
    limit(20)
  );
  unsubscribers.push(
    onSnapshot(
      walletsQuery,
      (snap) => {
        const list: Wallet[] = snap.docs
          .map((d) => {
            const x = d.data();
            return {
              id: String(x.id || d.id),
              name: String(x.name || ''),
              type: x.type,
              accountNumber: x.accountNumber ? String(x.accountNumber) : undefined,
              balance: Number(x.balance ?? 0),
              initialAllocation: Number(x.initialAllocation ?? 0),
              icon: String(x.icon || 'Wallet'),
              badgeText: String(x.badgeText || 'Account'),
              isOnline: Boolean(x.isOnline ?? true),
            } as Wallet;
          })
          .sort((a, b) => a.id.localeCompare(b.id));
        cb.onWallets(list);
      },
      (err) => cb.onError(`Unable to sync wallets: ${err.message}`)
    )
  );

  const categoriesQuery = query(
    collection(db, 'users', uid, 'categories'),
    where('ownerId', '==', uid),
    limit(50)
  );
  unsubscribers.push(
    onSnapshot(
      categoriesQuery,
      (snap) => {
        const list: BudgetCategory[] = snap.docs.map((d) => {
          const x = d.data();
          return {
            key: String(x.key || d.id),
            name: String(x.name || ''),
            allocated: Number(x.allocated ?? 0),
            spent: Number(x.spent ?? 0),
            icon: String(x.icon || 'Tag'),
            color: String(x.color || '#0D5C63'),
          };
        });
        cb.onCategories(list);
      },
      (err) => cb.onError(`Unable to sync categories: ${err.message}`)
    )
  );

  const txQuery = query(
    collection(db, 'users', uid, 'transactions'),
    where('ownerId', '==', uid),
    orderBy('createdAt', 'desc'),
    limit(200)
  );
  unsubscribers.push(
    onSnapshot(
      txQuery,
      (snap) => {
        const list: Transaction[] = snap.docs.map((d) => {
          const x = d.data();
          return {
            id: String(x.id || d.id),
            title: String(x.title || ''),
            amount: Number(x.amount ?? 0),
            type: x.type,
            category: String(x.category || 'canteen'),
            walletId: String(x.walletId || 'w-1'),
            date: String(x.date || ''),
            time: String(x.time || ''),
            note: x.note ? String(x.note) : undefined,
            upiRef: x.upiRef ? String(x.upiRef) : undefined,
            isDuplicate: Boolean(x.isDuplicate ?? false),
          };
        });
        cb.onTransactions(list);
      },
      (err) => cb.onError(`Unable to sync transactions: ${err.message}`)
    )
  );

  const goalsQuery = query(
    collection(db, 'users', uid, 'goals'),
    where('ownerId', '==', uid),
    limit(50)
  );
  unsubscribers.push(
    onSnapshot(
      goalsQuery,
      (snap) => {
        const list: SavingsGoal[] = snap.docs.map((d) => {
          const x = d.data();
          return {
            id: String(x.id || d.id),
            title: String(x.title || ''),
            targetAmount: Number(x.targetAmount ?? 0),
            currentAmount: Number(x.currentAmount ?? 0),
            deadline: String(x.deadline || ''),
            category: String(x.category || ''),
            streakDays: Number(x.streakDays ?? 0),
            icon: String(x.icon || 'Target'),
          };
        });
        cb.onGoals(list);
      },
      (err) => cb.onError(`Unable to sync goals: ${err.message}`)
    )
  );

  const duesQuery = query(
    collection(db, 'users', uid, 'dues'),
    where('ownerId', '==', uid),
    limit(50)
  );
  unsubscribers.push(
    onSnapshot(
      duesQuery,
      (snap) => {
        const list: CampusDue[] = snap.docs.map((d) => {
          const x = d.data();
          return {
            id: String(x.id || d.id),
            title: String(x.title || ''),
            amount: Number(x.amount ?? 0),
            dueDate: String(x.dueDate || ''),
            type: x.type,
            isCredit: Boolean(x.isCredit ?? false),
            status: x.status === 'settled' ? 'settled' : 'pending',
            description: x.description ? String(x.description) : undefined,
          };
        });
        cb.onDues(list);
      },
      (err) => cb.onError(`Unable to sync dues: ${err.message}`)
    )
  );

  const splitsQuery = query(
    collection(db, 'users', uid, 'splits'),
    where('ownerId', '==', uid),
    limit(50)
  );
  unsubscribers.push(
    onSnapshot(
      splitsQuery,
      (snap) => {
        const list: BillSplit[] = snap.docs.map((d) => {
          const x = d.data();
          return {
            id: String(x.id || d.id),
            title: String(x.title || ''),
            category: x.category,
            totalAmount: Number(x.totalAmount ?? 0),
            splitType: x.splitType === 'custom' ? 'custom' : 'equal',
            paidBy: String(x.paidBy || 'you'),
            payerUpi: String(x.payerUpi || ''),
            members: Array.isArray(x.members) ? x.members : [],
            date: String(x.date || ''),
            settled: Boolean(x.settled ?? false),
            notes: x.notes ? String(x.notes) : undefined,
          };
        });
        cb.onSplits(list);
      },
      (err) => cb.onError(`Unable to sync shared bills: ${err.message}`)
    )
  );

  return () => {
    for (const unsub of unsubscribers) {
      unsub();
    }
  };
}

export async function saveUserProfileDoc(uid: string, profile: UserProfile): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      name: clampStr(profile.name, 80, 'RupeeFlow User'),
      avatar: clampStr(profile.avatar, 16, '🎓'),
      monthlyAllowance: Math.max(0, Number(profile.monthlyAllowance) || 0),
      dailySpendingLimitMode: profile.dailySpendingLimitMode === 'custom' ? 'custom' : 'auto',
      customDailyLimit: Math.max(0, Number(profile.customDailyLimit) || 0),
      allowanceDayOfMonth: Math.min(31, Math.max(1, Math.round(profile.allowanceDayOfMonth || 1))),
      alertThresholdPercent: Math.min(100, Math.max(50, Math.round(profile.alertThresholdPercent || 90))),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function recordTransactionAtomic(
  uid: string,
  txData: Omit<Transaction, 'id'>,
  wallets: Wallet[],
  categories: BudgetCategory[]
): Promise<void> {
  const txId = sanitizeId(`tx_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`);
  const path = `users/${uid}/transactions/${txId}`;
  try {
    const batch = writeBatch(db);
    const txPayload: Record<string, unknown> = {
      id: txId,
      ownerId: uid,
      title: clampStr(txData.title, 140, 'Entry'),
      amount: Math.max(0.01, Number(txData.amount)),
      type: txData.type,
      category: clampStr(txData.category, 64, 'canteen'),
      walletId: sanitizeId(txData.walletId),
      date: clampStr(txData.date, 64, new Date().toISOString()),
      time: clampStr(txData.time, 32, 'Now'),
      isDuplicate: Boolean(txData.isDuplicate ?? false),
      createdAt: serverTimestamp(),
    };
    if (txData.note && txData.note.trim()) {
      txPayload.note = clampStr(txData.note, 280);
    }
    if (txData.upiRef && txData.upiRef.trim()) {
      txPayload.upiRef = clampStr(txData.upiRef, 100);
    }

    batch.set(doc(db, 'users', uid, 'transactions', txId), txPayload);

    const targetWallet = wallets.find((w) => w.id === txData.walletId);
    if (targetWallet) {
      const delta =
        txData.type === 'income' || txData.type === 'refund'
          ? txData.amount
          : -txData.amount;
      batch.update(doc(db, 'users', uid, 'wallets', targetWallet.id), {
        balance: Math.max(0, targetWallet.balance + delta),
        updatedAt: serverTimestamp(),
      });
    }

    const catKey = sanitizeId(txData.category);
    const existingCat = categories.find((c) => c.key === txData.category || c.key === catKey);

    if (txData.type === 'expense') {
      if (existingCat) {
        batch.update(doc(db, 'users', uid, 'categories', existingCat.key), {
          spent: existingCat.spent + txData.amount,
          updatedAt: serverTimestamp(),
        });
      } else {
        const formattedName =
          catKey.charAt(0).toUpperCase() + catKey.slice(1).replace(/_/g, ' ');
        batch.set(doc(db, 'users', uid, 'categories', catKey), {
          key: catKey,
          ownerId: uid,
          name: clampStr(formattedName, 80, 'Custom'),
          allocated: 0,
          spent: txData.amount,
          icon: 'Tag',
          color: '#6366F1',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } else if (txData.type === 'refund' && existingCat) {
      batch.update(doc(db, 'users', uid, 'categories', existingCat.key), {
        spent: Math.max(0, existingCat.spent - txData.amount),
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function transferFundsAtomic(
  uid: string,
  fromWallet: Wallet,
  toWallet: Wallet,
  amount: number
): Promise<void> {
  const txId = sanitizeId(`tx_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`);
  const path = `users/${uid}/transactions/${txId}`;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'users', uid, 'wallets', fromWallet.id), {
      balance: Math.max(0, fromWallet.balance - amount),
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'users', uid, 'wallets', toWallet.id), {
      balance: toWallet.balance + amount,
      updatedAt: serverTimestamp(),
    });

    const now = new Date();
    const time = now.toLocaleTimeString('en-IN', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
    batch.set(doc(db, 'users', uid, 'transactions', txId), {
      id: txId,
      ownerId: uid,
      title: clampStr(
        `Transfer: ${fromWallet.name.split('(')[0].trim()} → ${toWallet.name.split('(')[0].trim()}`,
        140,
        'Transfer'
      ),
      amount,
      type: 'transfer',
      category: 'savings',
      walletId: toWallet.id,
      date: now.toISOString(),
      time,
      note: 'Internal wallet transfer',
      isDuplicate: false,
      createdAt: serverTimestamp(),
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveWalletsBatch(uid: string, nextWallets: Wallet[]): Promise<void> {
  const path = `users/${uid}/wallets`;
  try {
    const batch = writeBatch(db);
    for (const w of nextWallets) {
      batch.update(doc(db, 'users', uid, 'wallets', w.id), {
        name: clampStr(w.name, 80, 'Account'),
        accountNumber: clampStr(w.accountNumber || '', 64),
        balance: Math.max(0, Number(w.balance) || 0),
        initialAllocation: Math.max(0, Number(w.initialAllocation) || 0),
        badgeText: clampStr(w.badgeText, 40, 'Account'),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function addCategoryDoc(uid: string, cat: BudgetCategory): Promise<void> {
  const key = sanitizeId(cat.key);
  const path = `users/${uid}/categories/${key}`;
  try {
    await setDoc(doc(db, 'users', uid, 'categories', key), {
      key,
      ownerId: uid,
      name: clampStr(cat.name, 80, 'Category'),
      allocated: Math.max(0, Number(cat.allocated) || 0),
      spent: Math.max(0, Number(cat.spent) || 0),
      icon: clampStr(cat.icon, 40, 'Tag'),
      color: clampStr(cat.color, 20, '#0D5C63'),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateCategoryDoc(uid: string, cat: BudgetCategory): Promise<void> {
  const key = sanitizeId(cat.key);
  const path = `users/${uid}/categories/${key}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'categories', key), {
      name: clampStr(cat.name, 80, 'Category'),
      allocated: Math.max(0, Number(cat.allocated) || 0),
      spent: Math.max(0, Number(cat.spent) || 0),
      icon: clampStr(cat.icon, 40, 'Tag'),
      color: clampStr(cat.color, 20, '#0D5C63'),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateCategoryBudgetDoc(
  uid: string,
  key: string,
  allocated: number
): Promise<void> {
  const safeKey = sanitizeId(key);
  const path = `users/${uid}/categories/${safeKey}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'categories', safeKey), {
      allocated: Math.max(0, Number(allocated) || 0),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function resetCategorySpendDoc(uid: string, key: string): Promise<void> {
  const safeKey = sanitizeId(key);
  const path = `users/${uid}/categories/${safeKey}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'categories', safeKey), {
      spent: 0,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCategoryDoc(uid: string, key: string): Promise<void> {
  const safeKey = sanitizeId(key);
  const path = `users/${uid}/categories/${safeKey}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'categories', safeKey));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function addGoalDoc(uid: string, goal: SavingsGoal): Promise<void> {
  const id = sanitizeId(goal.id);
  const path = `users/${uid}/goals/${id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'goals', id), {
      id,
      ownerId: uid,
      title: clampStr(goal.title, 100, 'Goal'),
      targetAmount: Math.max(1, Number(goal.targetAmount) || 1),
      currentAmount: Math.max(0, Number(goal.currentAmount) || 0),
      deadline: clampStr(goal.deadline, 40, '2026'),
      category: clampStr(goal.category, 50, 'General'),
      streakDays: Math.max(0, Math.round(goal.streakDays || 1)),
      icon: clampStr(goal.icon, 40, 'Target'),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function depositToGoalAtomic(
  uid: string,
  goal: SavingsGoal,
  amount: number,
  sourceWallet?: Wallet
): Promise<void> {
  const txId = sanitizeId(`tx_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`);
  const path = `users/${uid}/goals/${goal.id}`;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'users', uid, 'goals', goal.id), {
      currentAmount: goal.currentAmount + amount,
      streakDays: goal.streakDays + 1,
      updatedAt: serverTimestamp(),
    });

    if (sourceWallet) {
      batch.update(doc(db, 'users', uid, 'wallets', sourceWallet.id), {
        balance: Math.max(0, sourceWallet.balance - amount),
        updatedAt: serverTimestamp(),
      });
    }

    const now = new Date();
    const time = now.toLocaleTimeString('en-IN', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
    batch.set(doc(db, 'users', uid, 'transactions', txId), {
      id: txId,
      ownerId: uid,
      title: clampStr(`Stash Deposit: ${goal.title}`, 140, 'Stash Deposit'),
      amount,
      type: 'transfer',
      category: 'savings',
      walletId: sourceWallet?.id || 'w-1',
      date: now.toISOString(),
      time,
      note: 'Transferred to reserve stash',
      isDuplicate: false,
      createdAt: serverTimestamp(),
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function addDueDoc(uid: string, due: CampusDue): Promise<void> {
  const id = sanitizeId(due.id);
  const path = `users/${uid}/dues/${id}`;
  try {
    const payload: Record<string, unknown> = {
      id,
      ownerId: uid,
      title: clampStr(due.title, 120, 'Due'),
      amount: Math.max(1, Number(due.amount) || 1),
      dueDate: clampStr(due.dueDate, 40, 'Upcoming'),
      type: due.type,
      isCredit: Boolean(due.isCredit ?? false),
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (due.description && due.description.trim()) {
      payload.description = clampStr(due.description, 240);
    }
    await setDoc(doc(db, 'users', uid, 'dues', id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function settleDueAtomic(
  uid: string,
  due: CampusDue,
  wallets: Wallet[],
  categories: BudgetCategory[]
): Promise<void> {
  const path = `users/${uid}/dues/${due.id}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'dues', due.id), {
      status: 'settled',
      updatedAt: serverTimestamp(),
    });

    const now = new Date();
    const time = now.toLocaleTimeString('en-IN', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
    await recordTransactionAtomic(
      uid,
      {
        title: due.isCredit ? `Stipend Disbursed: ${due.title}` : `Paid: ${due.title}`,
        amount: due.amount,
        type: due.isCredit ? 'income' : 'expense',
        category: due.isCredit ? 'scholarship' : 'college_fees',
        walletId: wallets[0]?.id || 'w-1',
        date: now.toISOString(),
        time,
        note: due.description,
      },
      wallets,
      categories
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function addSplitDoc(uid: string, split: BillSplit): Promise<void> {
  const id = sanitizeId(split.id);
  const path = `users/${uid}/splits/${id}`;
  try {
    const cleanMembers = split.members.slice(0, 20).map((m) => {
      const memberObj: Record<string, unknown> = {
        id: sanitizeId(m.id),
        name: clampStr(m.name, 80, 'Member'),
        amountOwed: Math.max(0, Number(m.amountOwed) || 0),
        paidAmount: Math.max(0, Number(m.paidAmount) || 0),
      };
      if (m.upiId && m.upiId.trim()) {
        memberObj.upiId = clampStr(m.upiId, 100);
      }
      return memberObj;
    });

    const payload: Record<string, unknown> = {
      id,
      ownerId: uid,
      title: clampStr(split.title, 120, 'Shared Bill'),
      category: split.category,
      totalAmount: Math.max(1, Number(split.totalAmount) || 1),
      splitType: split.splitType === 'custom' ? 'custom' : 'equal',
      paidBy: clampStr(split.paidBy, 80, 'you'),
      payerUpi: clampStr(split.payerUpi, 100, 'you@upi'),
      members: cleanMembers,
      date: clampStr(split.date, 40, 'Today'),
      settled: Boolean(split.settled ?? false),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (split.notes && split.notes.trim()) {
      payload.notes = clampStr(split.notes, 240);
    }

    await setDoc(doc(db, 'users', uid, 'splits', id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function settleSplitMemberAtomic(
  uid: string,
  split: BillSplit,
  memberId: string,
  amount: number,
  wallets: Wallet[],
  categories: BudgetCategory[]
): Promise<void> {
  const path = `users/${uid}/splits/${split.id}`;
  try {
    const nextMembers = split.members.slice(0, 20).map((m) => {
      const updated = m.id === memberId ? { ...m, paidAmount: m.amountOwed } : m;
      const obj: Record<string, unknown> = {
        id: sanitizeId(updated.id),
        name: clampStr(updated.name, 80, 'Member'),
        amountOwed: Math.max(0, Number(updated.amountOwed) || 0),
        paidAmount: Math.max(0, Number(updated.paidAmount) || 0),
      };
      if (updated.upiId && updated.upiId.trim()) {
        obj.upiId = clampStr(updated.upiId, 100);
      }
      return obj;
    });

    const allSettled = nextMembers.every(
      (m) =>
        Number(m.paidAmount) >= Number(m.amountOwed) ||
        String(m.name).includes('You')
    );

    await updateDoc(doc(db, 'users', uid, 'splits', split.id), {
      members: nextMembers,
      settled: allSettled,
      updatedAt: serverTimestamp(),
    });

    const member = split.members.find((m) => m.id === memberId);
    const now = new Date();
    const time = now.toLocaleTimeString('en-IN', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });

    await recordTransactionAtomic(
      uid,
      {
        title: `Settled: ${member?.name || 'Friend'} (${split.title})`,
        amount,
        type: 'refund',
        category: 'study',
        walletId: wallets[0]?.id || 'w-1',
        date: now.toISOString(),
        time,
        note: 'UPI bill settlement received',
      },
      wallets,
      categories
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function resetLedgerToZeroAtomic(
  uid: string,
  wallets: Wallet[],
  categories: BudgetCategory[],
  transactions: Transaction[],
  goals: SavingsGoal[],
  dues: CampusDue[],
  splits: BillSplit[]
): Promise<void> {
  const path = `users/${uid}`;
  try {
    const ops: Array<(b: ReturnType<typeof writeBatch>) => void> = [];

    for (const w of wallets) {
      ops.push((b) =>
        b.update(doc(db, 'users', uid, 'wallets', w.id), {
          balance: 0,
          updatedAt: serverTimestamp(),
        })
      );
    }
    for (const c of categories) {
      ops.push((b) =>
        b.update(doc(db, 'users', uid, 'categories', c.key), {
          allocated: 0,
          spent: 0,
          updatedAt: serverTimestamp(),
        })
      );
    }
    for (const t of transactions) {
      ops.push((b) => b.delete(doc(db, 'users', uid, 'transactions', t.id)));
    }
    for (const g of goals) {
      ops.push((b) => b.delete(doc(db, 'users', uid, 'goals', g.id)));
    }
    for (const d of dues) {
      ops.push((b) => b.delete(doc(db, 'users', uid, 'dues', d.id)));
    }
    for (const s of splits) {
      ops.push((b) => b.delete(doc(db, 'users', uid, 'splits', s.id)));
    }

    // Firestore batches support up to 500 writes
    for (let i = 0; i < ops.length; i += 400) {
      const batch = writeBatch(db);
      const chunk = ops.slice(i, i + 400);
      for (const apply of chunk) {
        apply(batch);
      }
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
