# Security Spec — TUMAINI Firestore Rules

## 1. Data Invariants
1. **Isolated PII**: `/users/{userId}` holds private phone numbers and preferences; only `request.auth.uid == userId` or verified admin can read or update. No blanket `list` access.
2. **Public vs Private Split**: `/public_fundis/{fundiId}` contains zero phone numbers or emails. Worker contact numbers live in `/fundi_contacts/{fundiId}`, accessible only to signed-in verified users (`email_verified == true`).
3. **No Self-Verification**: Workers creating a `/public_fundis/{fundiId}` document must set `verifiedId: false`, `rating: 0`, `reviewCount: 0`, `jobsCompleted: 0`. Only a verified admin can set `verifiedId: true`.
4. **No Self-Assigned Admin**: Users can only register with `role` in `['client', 'fundi']`, and `role` is immutable after creation.
5. **Escrow State Integrity**: Bookings start strictly at `status: 'bloque'` owned by `clientUid == request.auth.uid`. Amounts (`amountFc`), providers, and receipt references are immutable after creation.
6. **Participant-Only Messages**: `/bookings/{bookingId}/messages/{messageId}` checks the parent booking (`get()`) to allow only `clientUid` or `fundiOwnerUid` (or admin).
7. **Immutable Audit Trail**: Bookings and reviews cannot be deleted by clients or workers; released bookings (`status == 'libere'`) are terminally locked.

## 2. The "Dirty Dozen" Attack Payloads (All Must Fail with `PERMISSION_DENIED`)
1. Reading `/users/other-uid` as a signed-in non-owner client.
2. Listing `/users` as a regular client or worker.
3. Creating `/users/my-uid` with `role: "admin"` or ghost field `isVerified: true`.
4. Updating `/users/my-uid` to change `role` from `"client"` to `"admin"`.
5. Creating `/public_fundis/my-uid` with `verifiedId: true` or `rating: 5.0`.
6. Updating `/public_fundis/other-uid` as a non-owner worker.
7. Reading `/fundi_contacts/jean-mukamba` while unauthenticated or with `email_verified: false`.
8. Creating `/bookings/b1` with `clientUid: "victim-uid"` or initial `status: "libere"` or `amountFc: -5000`.
9. Client updating `/bookings/b1` directly from `status: "bloque"` to `"libere"` (skipping worker completion) or modifying `amountFc`.
10. Worker updating `/bookings/b1` to set `status: "libere"` (self-releasing escrow funds!).
11. Deleting `/bookings/b1` or updating a booking already in terminal state `status: "libere"`.
12. Creating `/bookings/b1/messages/m1` as an unrelated third user or creating `/reviews/r1` referencing a fake non-existent `bookingId`.
