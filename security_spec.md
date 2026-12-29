# RootShell: NetHunter — Security Specification (Phase 0)

## 1. Data Invariants
1. **Leaderboard Integrity (`/leaderboard/{entryId}`)**: Every entry has `entryId == request.auth.uid`, `ownerId == request.auth.uid`, `visibility == 'public'`, bounded `points` (0..500000), `accuracyPct` (0..100), non-empty `codename` (2..32 chars), server timestamp `updatedAt == request.time`, and NO PII (`email`, `phone`, `address`).
2. **PII Isolation (`/users/{userId}/private/{docId}`)**: Only the verified authenticated owner (`request.auth.uid == userId && request.auth.token.email_verified == true`) may read, list, create, or update their private progress document.
3. **Scenario Catalog Protection (`/scenarios/{scenarioId}`)**: Published exploit scenario updates are publicly readable (`resource.data.published == true`), and writable strictly by verified admins (`isAdmin()`).
4. **Global Default Deny**: Any path not explicitly matched is denied for both read and write.

## 2. Dirty Dozen Attack Payloads
1. Unauthenticated write to `/leaderboard/attacker` -> DENIED (`request.auth != null`).
2. Spoofed `ownerId` write to `/leaderboard/victim` by `attacker` -> DENIED (`entryId == request.auth.uid && ownerId == request.auth.uid`).
3. Shadow field injection (`isAdmin: true`) on `/leaderboard/{uid}` -> DENIED (`hasOnly`).
4. Negative or absurd `points: 999999999` on `/leaderboard/{uid}` -> DENIED (`points >= 0 && points <= 500000`).
5. Out-of-bounds `accuracyPct: 140` on `/leaderboard/{uid}` -> DENIED (`accuracyPct >= 0 && accuracyPct <= 100`).
6. Forged client `createdAt` timestamp on `/leaderboard/{uid}` -> DENIED (`createdAt == request.time`).
7. Cross-user read on `/users/victim/private/progress` -> DENIED (`request.auth.uid == userId`).
8. Unverified email (`email_verified: false`) attempting write on `/users/{uid}/private/progress` -> DENIED.
9. Oversized document ID (`'a'.repeat(300)`) on `/leaderboard/{id}` -> DENIED (`isValidId`).
10. Unbounded array (`completedMissionIds.size() == 200`) -> DENIED (`size() <= 100`).
11. Non-admin attempting to publish malicious scenario to `/scenarios/evil` -> DENIED (`isAdmin()`).
12. Unauthenticated list query on `/users/{uid}/private` -> DENIED (`isOwner(userId)`).
