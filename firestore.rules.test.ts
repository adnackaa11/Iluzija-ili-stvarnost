/**
 * Adversarial "Dirty Dozen" Security Rules Test Specification
 * Run with Firebase Emulator Suite (`@firebase/rules-unit-testing`) if available.
 */
export interface DirtyDozenCase {
  id: number;
  name: string;
  actor: { uid: string; email?: string; email_verified?: boolean } | null;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
  mitigatingRule: string;
}

export const DIRTY_DOZEN_TESTS: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Identity Spoofing on User Create',
    actor: { uid: 'alice', email: 'alice@example.com', email_verified: true },
    operation: 'create',
    path: 'users/bob',
    payload: { uid: 'bob', email: 'bob@example.com', displayName: 'Bob' },
    expected: 'PERMISSION_DENIED',
    mitigatingRule: 'isOwner(userId) && data.uid == request.auth.uid',
  },
  {
    id: 2,
    name: 'PII Blanket Read on Another User',
    actor: { uid: 'alice', email: 'alice@example.com', email_verified: true },
    operation: 'get',
    path: 'users/bob',
    expected: 'PERMISSION_DENIED',
    mitigatingRule: 'allow get: if isSignedIn() && isValidId(userId) && isOwner(userId)',
  },
  {
    id: 3,
    name: 'Shadow / Ghost Field Injection (isAdmin)',
    actor: { uid: 'alice', email: 'alice@example.com', email_verified: true },
    operation: 'create',
    path: 'users/alice',
    payload: { uid: 'alice', isAdmin: true },
    expected: 'PERMISSION_DENIED',
    mitigatingRule: 'data.keys().hasOnly([...]) inside isValidUserProfile',
  },
  {
    id: 4,
    name: 'Unverified Email Write Attempt',
    actor: { uid: 'alice', email: 'alice@example.com', email_verified: false },
    operation: 'create',
    path: 'users/alice',
    payload: { uid: 'alice', email: 'alice@example.com', displayName: 'Alice' },
    expected: 'PERMISSION_DENIED',
    mitigatingRule: 'isVerifiedUser() requires request.auth.token.email_verified == true',
  },
  {
    id: 5,
    name: 'Backdated Timestamp Forge',
    actor: { uid: 'alice', email: 'alice@example.com', email_verified: true },
    operation: 'create',
    path: 'users/alice',
    payload: { uid: 'alice', createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
    mitigatingRule: 'incoming().createdAt == request.time',
  },
  {
    id: 6,
    name: 'Immutable createdAt / email Tamper',
    actor: { uid: 'alice', email: 'alice@example.com', email_verified: true },
    operation: 'update',
    path: 'users/alice',
    payload: { email: 'spoof@example.com' },
    expected: 'PERMISSION_DENIED',
    mitigatingRule: 'incoming().email == existing().email && affectedKeys().hasOnly(...)',
  },
  {
    id: 7,
    name: 'Orphaned Session Creation (No Atomic User Update)',
    actor: { uid: 'alice', email: 'alice@example.com', email_verified: true },
    operation: 'create',
    path: 'users/alice/sessions/sess_1',
    payload: { uid: 'alice', chapterId: 'ch1', score: 300, status: 'completed' },
    expected: 'PERMISSION_DENIED',
    mitigatingRule: 'getAfter(/databases/$(database)/documents/users/$(userId)).data.updatedAt == request.time',
  },
  {
    id: 8,
    name: 'Terminal State Mutation on Completed Session',
    actor: { uid: 'alice', email: 'alice@example.com', email_verified: true },
    operation: 'update',
    path: 'users/alice/sessions/sess_1',
    payload: { score: 9999 },
    expected: 'PERMISSION_DENIED',
    mitigatingRule: 'allow update: if false on /users/{userId}/sessions/{sessionId}',
  },
  {
    id: 9,
    name: 'Value Poisoning on Whitelisted DisplayName',
    actor: { uid: 'alice', email: 'alice@example.com', email_verified: true },
    operation: 'update',
    path: 'users/alice',
    payload: { displayName: 'X'.repeat(500) },
    expected: 'PERMISSION_DENIED',
    mitigatingRule: 'isValidUserProfile enforces data.displayName.size() <= 32',
  },
  {
    id: 10,
    name: 'Array Overflow & Unknown Chapter ID Injection',
    actor: { uid: 'alice', email: 'alice@example.com', email_verified: true },
    operation: 'update',
    path: 'users/alice',
    payload: { unlockedChapters: ['ch1', 'ch2', 'ch3', 'ch4', 'ch99'] },
    expected: 'PERMISSION_DENIED',
    mitigatingRule: 'isValidChapterArray enforces size() <= 4 && hasOnly([ch1..ch4])',
  },
  {
    id: 11,
    name: 'Path Variable ID Poisoning',
    actor: { uid: 'alice', email: 'alice@example.com', email_verified: true },
    operation: 'create',
    path: 'users/alice/notes/bad$id..dot',
    payload: { uid: 'alice', chapterId: 'ch1', title: 'x', content: 'y' },
    expected: 'PERMISSION_DENIED',
    mitigatingRule: 'isValidId(noteId) requires ^[a-zA-Z0-9_\\-]+$ and size <= 128',
  },
  {
    id: 12,
    name: 'Unscoped Private Leaderboard List Scraping',
    actor: null,
    operation: 'list',
    path: 'leaderboard',
    expected: 'PERMISSION_DENIED',
    mitigatingRule: 'allow list: if existing().isPublic == true enforces query filter',
  },
];
