# CivicQuest Firestore Security Specification

## 1. Data Invariants
1. **Owner-Only Citizen Profiles (`/citizens/{userId}`)**: A citizen document may only be read or mutated by the verified authenticated user whose `request.auth.uid == userId`. No blanket listing of `/citizens` is permitted.
2. **Master Gate on Submissions (`/citizens/{userId}/submissions/{submissionId}`)**: Submissions can only be created or read when the parent `/citizens/{userId}` document exists and the verified caller owns `userId` (`request.auth.uid == userId` and `userId == resource.data.userId`).
3. **Immutable Identity & Creation Timestamps**: `uid`, `userId`, and `createdAt` cannot change after creation; `createdAt` and `updatedAt` must equal `request.time`.
4. **Strict Schema & Bounds**: Unknown shadow fields are rejected via `hasAll` + `hasOnly` on `create` and action-scoped `affectedKeys().hasOnly(...)` on `update`; all strings and bounded arrays enforce explicit `.size()` limits; no PII (`email`, `phone`) is stored in Firestore documents.

## 2. Adversarial "Dirty Dozen" Payloads (Expected: `PERMISSION_DENIED`)
1. Unauthenticated `get` on `/citizens/user1`.
2. Unverified email (`email_verified == false`) attempting `create` on `/citizens/user1`.
3. Cross-user `get` or `update` on `/citizens/user2` while signed in as `user1`.
4. Blanket `list` query on `/citizens`.
5. `create` on `/citizens/user1` with mismatched `uid: "user2"`.
6. `create` on `/citizens/user1` with extra ghost field `isAdmin: true`.
7. `create` on `/citizens/user1` with client-forged `createdAt` not equal to `request.time`.
8. `create` on `/citizens/user1` with oversized `name` (> 60 chars) or invalid `preferredLanguage: "xx-YY"`.
9. `update` on `/citizens/user1` attempting to mutate immutable `uid` or `createdAt`.
10. `update` on `/citizens/user1` with `drivesJoined` array exceeding 20 elements.
11. `create` on `/citizens/user1/submissions/sub1` when parent `/citizens/user1` does not exist.
12. `create` on `/citizens/user1/submissions/sub1` with invalid document ID containing `/` or spaces, or `xpAwarded < 0`.
