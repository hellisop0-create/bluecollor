# BLUE COLLOR — Security Specification (Phase 0)

## 1. Core Data Invariants
1. **Identity & Privilege Isolation**: No user may create a `users/{uid}` document with `role == 'admin'` or mutate their own `role` or `accountStatus`. Admin privileges are granted only via `/admins/{uid}` documents or the verified bootstrapped admin email (`grandszaheer01@gmail.com`).
2. **Professional Gatekeeping**: A professional profile created in `/professionals/{profId}` must start with `status == 'pending'`, `level == 0`, `completedJobs == 0`, `satisfiedClients == 0`, `averageRating == 0`, and `reviewCount == 0`. Only `isAdmin()` may transition `status` to `'approved'` or increment `level`.
3. **Exact Address Privacy**: Exact street addresses reside strictly in `/jobs/{jobId}/private/address` (readable only by the owning customer or admin) and are copied into `/bookings/{bookingId}` only upon quote acceptance.
4. **Quote Eligibility**: Only professionals whose `/professionals/{uid}` record has `status == 'approved'` may submit quotes in `/quotes/{quoteId}`.
5. **1:1 Completed-Booking Reviews**: Reviews use `reviewId == bookingId` and require the referenced booking to exist, belong to `request.auth.uid`, and have `status == 'completed'`.
6. **Participant-Only Chat**: Messages in `/conversations/{conversationId}/messages/{messageId}` enforce the Master Gate by checking `request.auth.uid in get(/databases/$(database)/documents/conversations/$(conversationId)).data.participantIds`.
7. **Promotion Integrity**: Level upgrade requests must target `currentLevel + 1`, meet the configured threshold, and can only be approved or rejected by `isAdmin()`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Self-Admin Escalation**: `POST /users/{uid}` with `{ role: "admin", ... }` -> `PERMISSION_DENIED`.
2. **Shadow Field Injection**: `POST /users/{uid}` with `{ ..., isVerifiedAdmin: true }` -> `PERMISSION_DENIED`.
3. **Self-Approve Professional**: `PATCH /professionals/{uid}` by owner with `{ status: "approved" }` -> `PERMISSION_DENIED`.
4. **Self-Promote Level**: `PATCH /professionals/{uid}` by owner with `{ level: 4 }` -> `PERMISSION_DENIED`.
5. **Pending Pro Quote**: `POST /quotes/{id}` by a `pending` professional -> `PERMISSION_DENIED`.
6. **PII Cross-Read**: `GET /users/{otherUid}` by a non-owner customer -> `PERMISSION_DENIED`.
7. **Exact Address Snooping**: `GET /jobs/{jobId}/private/address` by a non-owner professional -> `PERMISSION_DENIED`.
8. **Review Before Completion**: `POST /reviews/{bookingId}` when `booking.status == 'in_progress'` -> `PERMISSION_DENIED`.
9. **Chat Intrusion**: `GET /conversations/{cid}/messages/{mid}` by a user not in `participantIds` -> `PERMISSION_DENIED`.
10. **ID Poisoning**: `POST /jobs/{200-char-junk-id}` -> `PERMISSION_DENIED` (`isValidId` rejects > 128 chars).
11. **Timestamp Forgery**: `POST /jobs/{id}` with client `createdAt` != `request.time` -> `PERMISSION_DENIED`.
12. **Blanket Query Scrape**: `LIST /bookings` without scoping to `customerId` or `professionalId` -> `PERMISSION_DENIED`.
