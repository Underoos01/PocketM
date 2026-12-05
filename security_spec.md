# RupeeFlow Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants

1. **Zero-Trust Global Default**: Every path not explicitly matched is denied (`allow read, write: if false`).
2. **Verified Owner Isolation & PII Protection**:
   - `/users/{userId}` stores PII (`email`) and user settings. Only an authenticated, email-verified user (`request.auth.uid == userId && request.auth.token.email_verified == true`) may `get`, `create`, or `update` their own profile.
   - Blanket `list` on `/users` is strictly forbidden.
3. **Master Gate Relational Integrity**:
   - All subcollections (`/wallets`, `/categories`, `/transactions`, `/goals`, `/dues`, `/splits`) require the parent `/users/{userId}` document to exist (using `existsAfter` during atomic initial bootstrap `create` and `exists` for subsequent operations).
   - Every subcollection document must declare `ownerId == request.auth.uid`, which is immutable on updates.
4. **Path Variable Hardening**:
   - Every single-document operation (`get`, `create`, `update`, `delete`) validates `isValidId(docId)` (`^[a-zA-Z0-9_-]+$`, length `1..128`), preventing path/resource exhaustion attacks.
5. **Temporal Integrity & Immutable Audit Fields**:
   - `createdAt` must equal `request.time` on `create` and is immutable (`incoming().createdAt == existing().createdAt`) on `update`.
   - `updatedAt` must equal `request.time` on `create` and `update`.
6. **Strict Schema & Action-Based Updates**:
   - Every `create` checks both `keys().hasAll(...)` and `keys().hasOnly(...)` to block shadow fields.
   - Every `update` begins with `isValid*(incoming())`, enforces immutable fields, checks `updatedAt == request.time`, and scopes mutations to explicit named action allowlists via `incoming().diff(existing()).affectedKeys().hasOnly(...)`.
7. **Terminal State Locking & Bounded Arrays**:
   - `CampusDue`: once `status == 'settled'`, no subsequent update can revert or mutate it.
   - `BillSplit`: once `settled == true`, no subsequent update can reopen it; `members` array is strictly bounded (`1 <= members.size() <= 20`).
   - `Transaction`: ledger entries are append-only (`create` and owner `delete` on full reset only; `allow update: if false`) so accounting history cannot be silently altered.
8. **Secure List Queries**:
   - Every `allow list` explicitly checks `isOwner(userId) && resource.data.ownerId == request.auth.uid` so queries cannot bypass ownership enforcement.

---

## 2. Adversarial "Dirty Dozen" Payloads (Expected: `PERMISSION_DENIED`)

1. **Cross-User PII Read**: Authenticated User B attempts `get(/users/userA)` -> `PERMISSION_DENIED`.
2. **Unverified Email Write**: Authenticated User A with `email_verified: false` attempts `create(/users/userA)` -> `PERMISSION_DENIED`.
3. **Shadow Field Injection on Profile**: User A creates `/users/userA` with extra `{ isAdmin: true, role: "superadmin" }` -> `PERMISSION_DENIED` (blocked by `keys().hasOnly(...)`).
4. **UID Spoofing in Subcollection**: User A creates `/users/userA/transactions/tx1` with `{ ownerId: "userB" }` -> `PERMISSION_DENIED`.
5. **Path ID Poisoning**: User A writes `/users/userA/wallets/../../other` or 200-char ID -> `PERMISSION_DENIED` (blocked by `isValidId()`).
6. **Forged Client Timestamp**: User A creates `/users/userA/transactions/tx1` with `createdAt: Timestamp(2020-01-01)` instead of `serverTimestamp()` -> `PERMISSION_DENIED`.
7. **Value Poisoning on Balance**: User A updates `/users/userA/wallets/w-1` with `{ balance: -5000 }` or `{ balance: "not-a-number" }` -> `PERMISSION_DENIED` (blocked by `isValidWallet()`).
8. **String Size Exhaustion (Denial of Wallet)**: User A creates a transaction with a 5000-character `note` -> `PERMISSION_DENIED` (blocked by `note.size() <= 280`).
9. **Unbounded Array Attack on BillSplit**: User A creates `/users/userA/splits/s1` with 50 members -> `PERMISSION_DENIED` (blocked by `members.size() <= 20`).
10. **Terminal State Tampering on CampusDue**: User A updates `/users/userA/dues/d1` where `existing().status == 'settled'` back to `'pending'` -> `PERMISSION_DENIED`.
11. **Terminal State Tampering on BillSplit**: User A updates `/users/userA/splits/s1` where `existing().settled == true` back to `settled: false` -> `PERMISSION_DENIED`.
12. **Immutable Owner / CreatedAt Mutation**: User A updates `/users/userA/goals/g1` trying to alter `ownerId` or `createdAt` -> `PERMISSION_DENIED`.
