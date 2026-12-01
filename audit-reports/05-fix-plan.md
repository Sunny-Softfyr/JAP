# Ordered Fix Plan & Pending Business Decisions

Do **not** start fixing until a specific batch is approved. Each batch is small, ordered by dependency/risk, and specifies required verification.

---

## Batch 1 — Emergency Security & Financial Integrity (Backend)
**Goal:** Stop unauthenticated account takeover, payment/webhook bypasses, and destructive public endpoints.
- **Items:** `AUD-001`, `AUD-002`, `AUD-003`, `AUD-004`, `AUD-005`
  1. Remove unauthenticated JWT issuance from `POST /api/applications/apply` (use scoped one-application payment token or OTP verification).
  2. Enforce strict order-ID binding (`orderId` / `mouOrderId`), ownership check, server-side MOU amount, and Razorpay `status === "captured"` + `amount` + `currency` checks in `payments.js` and `mou.js`.
  3. Fail-closed Razorpay & RazorpayX webhooks (`payments.js`, `razorpay.js`, `payoutController.js`) using `timingSafeEqual`, remove `keySecret` fallback, and make `PayoutHistory` reversal atomic/idempotent.
  4. Move `router.use(authenticate)` + `authorize(...)` above all protected routes in `createPaper.js`; remove/lock `/employees/trigger-heal`; lock `questionBank.js` answers and `doctorRoutes.js` PII.
  5. Add `authorize()` to `card.js` admin routes, `feeStructure.js`, `blogs.js`, `calculator.js`, and `createPaper.js` MOU/WhatsApp routes; remove `Old Card` zero-price bypass for non-admins.
- **Dependencies:** None (must be deployed together with Frontend payment retry fix in Batch 3 if `/apply` token changes).
- **Required Tests:** Mocked Express integration tests for `/apply`, `/payments/verify`, `/mou/verify`, `/webhook`, `/create-paper/*`, `/cards/admin/*` (unauthorized -> `401/403`, ₹1 order replay -> `400`, duplicate webhook -> idempotent no-op).

## Batch 2 — Wallet, Withdrawal, Claims & Onboarding Atomicity (Backend)
**Goal:** Prevent negative balances, race conditions, mass assignment, and IDORs.
- **Items:** `AUD-006`, `AUD-007`, `AUD-013`, `AUD-014`, `AUD-015`, `AUD-032`, `AUD-036`
  1. Whitelist fields in `employees.js`, `administrativeStaff.js`, `pharmacies.js`, `doctorRoutes.js`, `applications.js`, `students.js`, `cardController.js`.
  2. Enforce `amount > 0` in `wallet.js`; fix `admin-recharge` `employee._id` update; abort/end leaked `ClientSession`s on validation errors.
  3. Make `withdrawalController.js` validate `BankAccount` before atomic `$inc` deduction (`salaryWallet: { $gte: amount }`), compute `maxAvailable` server-side, and make approve/reject/revert atomic.
  4. Enforce card ownership in `claimController.js:submitClaim` and stage/role checks in `updateClaimStatus`; disable or implement real `payClaim`; fix `refunds.js:82` duplicate key bug.
  5. Fix `pharmacyBillController.js` cross-pharmacy product scoping, `quantity > 0`, atomic stock check, and server-side totals.
- **Dependencies:** Batch 1.
- **Required Tests:** Concurrent mocked unit tests (double withdrawal, double webhook/refund, negative wallet deduct, cross-pharmacy bill).

## Batch 3 — Broken Core User Flows (Frontend + Email)
**Goal:** Fix crashes and broken user-facing features blocking Internal Testing.
- **Items:** `AUD-008`, `AUD-009`, `AUD-010`, `AUD-011`, `AUD-025`, `AUD-026`, `AUD-028`, `AUD-029`, `AUD-030`, `AUD-040`
  1. Fix `emailService.js:52` logo path (`../../admin/src/assets/JSSAogo.png`) + HTML escaping.
  2. Fix React Rules of Hooks in `WhatsAppChannelFloatingIcon.jsx` and `Verificationpage.jsx`.
  3. Fix `AdminDashboard.jsx` `/ 10` division bug and error swallowing; fix `ApplicationEdit.jsx` upload field `"file"`.
  4. Fix `JobDetail.jsx` payment retry flow (allow retrying `pending` applications without `400 Duplicate Application`) and `PaymentSuccess.jsx` (verify `paymentStatus === "paid"`, load photo/signature, `useCORS: true`, remove hardcoded `Complete` / `2024` / `/fill_application_print`).
  5. Fix `admin/src/App.jsx` duplicate `/meeting/:roomId` route, `MOUForm.jsx` / `WhatsAppChannelFloatingIcon.jsx` `/api` fallbacks, and SuperAdmin `AdminForm.jsx` `<form>` button + KM/meters unit alignment.
- **Dependencies:** Batch 1 for `/apply` retry contract.
- **Required Tests:** Build all 3 frontends (`admin`, `landing`, `superadmin`) + Puppeteer UI tests for Hooks crash, `ApplicationEdit` upload, `PaymentSuccess` status check, and `AdminDashboard` KPI numbers.

## Batch 4 — Auth Hardening, Secrets Hygiene & Stale/Stub Cleanup
**Goal:** Close remaining auth/PII gaps and remove fake stubs/leaked credentials.
- **Items:** `AUD-016`, `AUD-017`, `AUD-018`, `AUD-019`, `AUD-020`, `AUD-021`, `AUD-022`, `AUD-023`, `AUD-027`, `AUD-041`, `AUD-042`
  1. Fix `trust proxy` config (`1` hop or specific proxy, not `true`), add `helmet` and auth/upload rate limiters, replace 50 MB `memoryStorage` with bounded limits.
  2. Fix `auth.js`: remove role leak on `/login`, lock/remove legacy `admin` OTP bypass, send real email + `crypto.randomInt` + lockout + session revocation on `/forgot-password` & `/reset-password*`, fix `/admin/*` vs `superadmin` checks, strip `Session.token` from `/superadmin/sessions`.
  3. Remove secret return in `settings.js`, remove `console.log(credentials)` in `razorpayX.js`, switch Nimbus SMS to HTTPS + parse response body properly, fix `whatsappService.js` lazy env read.
  4. Remove or wire fake stubs (`admin/src/pages/Landing/Contactspage.jsx`, `Verificationpage.jsx`, `landing/src/pages/Enquirypage.jsx`, `landing/src/components/Header.jsx` / `Sidebar.jsx`), fix `/api/files` `nosniff`/attachment headers, remove `admin/.env` & `landing/.env` backend secrets and `STATIC_ADMIN.md`/`nimbus_debug.log`.
- **Dependencies:** Batch 1–3.
- **Required Tests:** Auth security test suite + `grep` check for secrets/stubs + full builds.

## Batch 5 — Production Readiness, Storage, Scheduler & Cleanup
**Goal:** Prepare for stable multi-instance Linux production deployment.
- **Items:** `AUD-012`, `AUD-024`, `AUD-031`, `AUD-033`–`AUD-035`, `AUD-038`, `AUD-039`, `AUD-044`–`AUD-052`
  1. Migrate local `backend/uploads/` to Cloudinary/object storage (or document single-instance persistent volume).
  2. Add Linux Devanagari font (`Noto Sans Devanagari`) + `--disable-dev-shm-usage` + concurrency limit to `donationCertificatePdf.js`.
  3. Fix `server.js` CORS domain (`janarogyapariyojana.com`), DB-aware `/health`, `SIGTERM` graceful shutdown, `scheduler.js` lock/IST/ID bugs, `resignations.js` missing `mongoose` import, `cashfree.js` env mismatch, `Card.cardId` `sparse: true` index, `superadmin/vercel.json`, and `admin` bundle code-splitting + image optimization.
- **Dependencies:** User deployment architecture decision.
- **Required Tests:** Linux Docker/staging smoke test (Puppeteer Hindi PDF render, `/health`, `SIGTERM`, cron dry-run).

---

## Decisions Needed From You Before Fixing

1. **Organization Branding & Contact Details (`AUD-041` / Section 4):**
   - Official English/Hindi name (`Jan Arogya Pariyojana` vs `Jan Swasthya Sahayata Abhiyan`), Parent Board (`Healthcare Research & Development Board` vs `Jan Kalyan Health Board` vs `NAC India`), Official Domain (`janarogyapariyojana.com` vs `jssabhiyan.com`), Support Email (`support@` vs `info@`), and Helpline Phone (`+91-9801060798` vs `+91-9546599311` vs `9289397569`).
2. **Duplicate `admin/src/pages/Landing/` Pages (`AUD-027`):**
   - Should `admin` portal keep public landing/verification/contact routes (and sync them with `landing/`), or remove/redirect them to `landing`?
3. **File Storage Architecture (`AUD-012`):**
   - Move all uploads (`photos`, `signatures`, `claims`, `meetings`) to Cloudinary/S3, or keep local disk on a single VPS with a persistent volume?
4. **SuperAdmin Geofence Radius (`AUD-030`):**
   - Should geofence radius be configured in **kilometers** (convert `km * 1000` in backend) or **meters** (update UI label)?
5. **Membership & Disabled Features (`AUD-051`):**
   - Keep `/membership` disabled (`Navigate to="/"`), and delete/archive the ~40 ad-hoc scripts in `backend/` and `backend/scratch/`?
6. **Live Donation Certificate (`03-feature-status.md`):**
   - Confirm whether to keep live donation certificates disabled (`503`) until the official seal asset is provided.
