# Security Specification — MISFIT SOCIETY (M✕S)

## 1. Data Invariants
- `/shoes/{shoeId}` contains public retail catalog metadata (no customer PII).
- `/socialAccounts/{accountId}` and `/storeConfig/public` contain public storefront links and WhatsApp routing digits only.
- `/staffAccounts/{staffKey}` and `/admins/{userId}` store approved staff emails/UIDs, roles (`admin` | `staff`), and `active` flags enforced directly by Firestore Security Rules.
- Only verified Google-authenticated users (`email_verified == true`) whose email matches the bootstrap owner or an active record in `/staffAccounts` or `/admins` may mutate `/shoes`, `/socialAccounts`, or `/storeConfig/public`.
- Only full managers (`admin` role or bootstrap owner) may list, create, update, or delete `/staffAccounts` and `/admins`, and the bootstrap owner record cannot be deactivated or deleted.
- PII isolation: any non-manager signed-in user may only `get` their own exact derived key (`/staffAccounts/{emailToKey(email)}` or `/admins/{uid}`) to verify login eligibility and can never `list` or read other staff emails.

## 2. Adversarial Payloads Tested
1. Unauthenticated `create` on `/shoes/pair-1` -> `PERMISSION_DENIED`
2. Non-staff verified Google user `create` on `/shoes/pair-1` -> `PERMISSION_DENIED`
3. Spoofed admin email with `email_verified: false` -> `PERMISSION_DENIED`
4. Non-staff user `list` on `/staffAccounts` -> `PERMISSION_DENIED`
5. Non-staff user attempting self-promotion (`create` on `/staffAccounts/{ownKey}`) -> `PERMISSION_DENIED`
6. Non-staff user attempting `get` on another colleague's `/staffAccounts/{otherKey}` -> `PERMISSION_DENIED`
7. Staff user (`role: 'staff'`) attempting to add/update `/staffAccounts` or escalate to `admin` -> `PERMISSION_DENIED`
8. Staff/admin attempting to delete or deactivate the bootstrap owner document -> `PERMISSION_DENIED`
9. Shadow/ghost field injection (`isSuperAdmin: true`) on `/shoes` or `/staffAccounts` -> `PERMISSION_DENIED`
10. Mismatched `email` vs `staffKey` on `/staffAccounts/{staffKey}` -> `PERMISSION_DENIED`
11. Client-forged `createdAt` or `updatedAt` not equal to `request.time` -> `PERMISSION_DENIED`
12. Path ID poisoning (`/shoes/../../bad$id` or `/staffAccounts/bad@key`) -> `PERMISSION_DENIED`
