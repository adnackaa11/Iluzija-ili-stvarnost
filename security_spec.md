# Security Specification — Iluzija il stvarnost

## 1. Data Invariants
1. **Master Source of Truth**: `/users/{userId}` is the canonical parent record for a player. No `sessions` or `notes` subcollection document can exist without its parent `/users/{userId}` document belonging to `request.auth.uid`.
2. **PII Isolation (Split Collection)**: `email` is stored strictly in `/users/{userId}` with `allow get: if isOwner(userId)` and `allow list: if false`. Public rankings live exclusively in `/leaderboard/{userId}` containing zero PII fields.
3. **Atomic Profile & Leaderboard Creation**: Creating `/users/{userId}` requires atomic creation of `/leaderboard/{userId}` in the same write batch (`existsAfter`), and vice versa.
4. **Atomic Session Recording**: Creating `/users/{userId}/sessions/{sessionId}` requires the parent `/users/{userId}` document to update `updatedAt == request.time` in the same batch (`getAfter`).
5. **Terminal Session Immutability**: Once a `GameSession` document is written with `status == 'completed'`, updates are permanently denied (`allow update: if false`).
6. **Verified Identity Only**: Every write operation requires `request.auth != null && request.auth.token.email_verified == true`.
7. **Temporal Integrity**: `createdAt` must equal `request.time` on create and remain immutable on update. `updatedAt` must equal `request.time` on every create/update.
8. **Strict Key & Size Bounds**: Every write validates exact required/allowed keys (`hasAll` + `hasOnly`), string length bounds, numeric ranges, bounded chapter arrays (`<= 4` and allowlisted IDs), and regex-safe document IDs (`^[a-zA-Z0-9_\-]+$`, max 128 chars).

## 2. The "Dirty Dozen" Attack Payloads (Expected: PERMISSION_DENIED)
1. **Identity Spoofing on User Create**: Auth as `alice`, create `/users/bob` with `uid: "bob"`.
2. **PII Blanket Read**: Auth as `alice`, `get` `/users/bob` or `list` `/users`.
3. **Shadow / Ghost Field Injection**: Auth as `alice`, create `/users/alice` containing extra field `isAdmin: true` or `role: "admin"`.
4. **Unverified Email Write**: Auth as `alice` with `email_verified: false`, attempt to create `/users/alice`.
5. **Backdated Timestamp Forge**: Auth as `alice`, create `/users/alice` with `createdAt: Timestamp(2020-01-01)` instead of `serverTimestamp()`.
6. **Immutable `createdAt` Tamper**: Auth as `alice`, update `/users/alice` modifying `createdAt` or `email`.
7. **Orphaned Session Creation (Atomicity Bypass)**: Auth as `alice`, create `/users/alice/sessions/s1` outside a batch without updating `/users/alice.updatedAt`.
8. **Terminal State Mutation**: Auth as `alice`, update `/users/alice/sessions/s1` attempting to raise `score` from `250` to `9999`.
9. **Value Poisoning on Whitelisted Update Key**: Auth as `alice`, update `/users/alice` with `displayName: "A".repeat(500)` or `totalScore: -50`.
10. **Array Overflow / Arbitrary Element Injection**: Auth as `alice`, update `/users/alice` with `unlockedChapters: ["ch1", "ch2", "ch3", "ch4", "ch999"]`.
11. **Path Variable ID Poisoning**: Auth as `alice`, create `/users/alice/notes/bad$id..with.dots` or a 200-character ID.
12. **Unscoped Private Leaderboard Scraping**: Unauthenticated or other user listing `/leaderboard` without `where('isPublic', '==', true)` or reading a private entry where `isPublic == false`.
