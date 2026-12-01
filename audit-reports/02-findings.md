# Full Audit Findings (`AUD-001` – `AUD-052`)

Confidence labels:
- **CONFIRMED**: Directly proven from code path or safe syntax/build output.
- **LIKELY**: Strong static evidence; exact runtime impact needs dev DB / live browser verification.
- **NEEDS VERIFICATION**: Requires runtime, server, or third-party dashboard check.

---

## 1. Critical Findings

### AUD-001 — Unauthenticated Account Takeover via JWT Issuance in `/api/applications/apply`
- **Severity:** Critical | **Type:** Security | **Module:** Applications / Auth | **Confidence:** CONFIRMED | **Launch Blocker:** Yes
- **Location:** `backend/routes/applications.js:115-205`
- **Evidence:** Looks up `User` by `$or: [{ phone: normalizedPhone }, { email }]` (`L115-120`). If `user` exists and has not applied for `jobPostingId`, creates an `Application` and returns `generateToken({ id: user._id.toString(), email: user.email || user.phone, role: user.role })` (`L183-187`) with zero password or OTP check. (If `user` does not exist, creates one with hardcoded `"JSSA@123"` at `L124`.)
- **How it fails:** Knowing any `employee`, `staff`, `applicant`, `cardHolder`, `doctor`, or `pharmacy` phone/email + active `jobPostingId` gives an unauthenticated attacker a valid 7-day JWT for that account. (`admin`/`superadmin` tokens without a `Session` doc are blocked by `middleware/auth.js:56-64`, but all other roles succeed.)
- **User Impact:** Full account takeover of non-admin users.
- **Suggested Fix:** Never issue a login JWT from `/apply`. Require OTP verification or authenticated session before linking to an existing user; for new users, issue a scoped one-application payment token rejected by normal auth middleware.
- **Regression Risk:** Medium (frontend `JobDetail.jsx` payment flow must use scoped payment token or OTP). | **Effort:** M

### AUD-002 — Payment & MOU Order-ID Binding and Ownership Bypass
- **Severity:** Critical | **Type:** Security | **Module:** Payments / MOU | **Confidence:** CONFIRMED | **Launch Blocker:** Yes
- **Location:** `backend/routes/payments.js:386-395, 479-532`; `backend/routes/mou.js:16-115, 121-304`
- **Evidence:**
  - `payments.js:386-394` (`POST /create-order`) overwrites `application.orderId` for any `applicationId` without ownership check.
  - `payments.js:479-532` (`POST /verify`) skips ownership when unauthenticated (`L482`), does not check `razorpay_order_id === application.orderId`, and `razorpay.payments.fetch()` (`L515-525`) only reads `.method` without checking `status === "captured"`, `amount`, or `currency` (and swallows errors).
  - `mou.js:87` trusts `amount` from `req.body`, lacks `createdBy === req.user.id`, and `mou.js:121-304` (`/verify`) does not verify `application.mouOrderId === razorpay_order_id` before setting `User.role = "employee"` (`L135` in webhook / `mou.js`).
- **How it fails:** Paying ₹1 on an attacker's own order and submitting the valid Razorpay signature with a victim's `applicationId` marks the victim's application/MOU `paid` and upgrades the attacker to `employee`.
- **User Impact:** Free application/MOU fraud and unauthorized promotion to `employee`.
- **Suggested Fix:** Bind `orderId` to `application.orderId` / `application.mouOrderId`, verify ownership, compute MOU fee server-side, and verify fetched Razorpay payment `status === "captured"`, `amount`, and `currency`.
- **Regression Risk:** Medium | **Effort:** M

### AUD-003 — Razorpay & RazorpayX Webhook Signature Bypass + Infinite Payout Refund Replay
- **Severity:** Critical | **Type:** Security / Bug | **Module:** Payments / Payouts | **Confidence:** CONFIRMED | **Launch Blocker:** Yes
- **Location:** `backend/utils/razorpay.js:86`; `backend/routes/payments.js:25-42`; `backend/controllers/payoutController.js:304-350`
- **Evidence:**
  - `razorpay.js:86` falls back to `razorpay.keySecret` if `webhookSecret` is unset.
  - `payments.js:28-32` skips signature verification if `!secret`.
  - `payoutController.js:309` uses `if (secret && signature)` — omitting `x-razorpay-signature` header bypasses HMAC verification completely! Lines `338-348` increment `Employee.salaryWallet` on `reversed`/`failed`/`rejected` without checking if `payoutRecord.status` was already terminal.
- **How it fails:** Unauthenticated attacker POSTs `{ event: "payout.reversed", payload: { payout: { entity: { id, status: "reversed" } } } }` without `x-razorpay-signature` repeatedly, crediting `salaryWallet` infinitely.
- **User Impact:** Financial loss via forged/replayed webhooks.
- **Suggested Fix:** Require `secret` and `signature` unconditionally (fail-closed `400`/`500`), use `crypto.timingSafeEqual`, remove `keySecret` fallback, and use atomic `PayoutHistory.findOneAndUpdate({ payoutId, status: { $nin: ["reversed", "failed", "rejected"] } }, ...)` before crediting `salaryWallet`.
- **Regression Risk:** Low | **Effort:** S

### AUD-004 — Unauthenticated Destructive & PII-Leaking Endpoints (`createPaper.js`, `employees.js`, `questionBank.js`, `doctorRoutes.js`)
- **Severity:** Critical | **Type:** Security | **Module:** Exam / Employees / Doctors | **Confidence:** CONFIRMED | **Launch Blocker:** Yes
- **Location:** `backend/routes/createPaper.js:641-1430` (before `router.use(authenticate)` at `L1466`); `backend/routes/employees.js:90-148`; `backend/routes/questionBank.js:36-109`; `backend/routes/doctorRoutes.js:411-505`
- **Evidence:**
  - `createPaper.js`: `DELETE /:id/attempts/:applicationId` (`L1315`), `DELETE /:id/attempts/bulk-reset` (`L1351`), `POST /:id/notify-manual` (`L919`), `GET /dev/migrate-reschedules` (`L1415`), plus `global-unassigned`, `global-candidates`, `/:id/attempts`, `/details/:id` all sit above `router.use(authenticate)` (`L1466`).
  - `employees.js:90`: `GET /trigger-heal` has no auth and mutates `Employee` designations/roles globally.
  - `questionBank.js:36,87`: public `GET` returns `correctAnswer` and `explanation`.
  - `doctorRoutes.js`: `GET /`, `/inactive`, `/:id` expose doctor `personalMobile`, `email`, `sessionHistory` unauthenticated.
- **How it fails:** Any anonymous internet user can wipe exam attempts, blast SMS/WhatsApp/Emails, leak all candidate/doctor PII, and cheat on exams.
- **User Impact:** Data destruction, PII breach, exam compromise.
- **Suggested Fix:** Move `router.use(authenticate)` + `authorize(...)` above all protected routes; delete or admin-lock `/dev/migrate-reschedules` and `/trigger-heal`.
- **Regression Risk:** Low | **Effort:** S

### AUD-005 — Missing `authorize()` on Card Admin CRUD, Fee Structure, Blogs & Exam Admin Endpoints
- **Severity:** Critical | **Type:** Security | **Module:** Cards / Fees / Blogs / Exams | **Confidence:** CONFIRMED | **Launch Blocker:** Yes
- **Location:** `backend/routes/card.js:11-22`; `backend/controllers/cardController.js:29-48`; `backend/routes/feeStructure.js:18-78`; `backend/routes/blogs.js:33-90`; `backend/routes/createPaper.js:2421-2804`; `backend/routes/calculator.js:19`
- **Evidence:**
  - `card.js` only uses `router.use(authenticate)` with zero `authorize()` calls; `adminCreateCard`, `adminUpdateCard`, `adminDeleteCard` have no role check, and `createCard` sets `CARD_PRICE = 0` when `cardType === "Old Card"`.
  - `feeStructure.js` `POST`, `PUT`, `DELETE` lack `authorize()`.
  - `blogs.js` `L36` has an empty `if (req.user.role !== "admin" ...)` body.
  - `createPaper.js` `/mou/update-status/:id`, `/mou/bulk-convert`, `/mou/notify`, `/test/whatsapp` lack `authorize()`.
- **How it fails:** Any logged-in `applicant` or `cardHolder` can create/delete cards, change `mouFee` to `₹0`, inject XSS into blogs, or convert applications to employees.
- **User Impact:** Complete privilege escalation across finance and content.
- **Suggested Fix:** Add explicit `authorize("admin", "superadmin")` (and `"staff"` only where intended) on all admin routes; remove `cardType === "Old Card"` zero-price bypass for non-admins.
- **Regression Risk:** Low | **Effort:** S

### AUD-006 — Mass Assignment & Non-Applicant Role Bypass Across Applications, Students, Onboarding & Pharmacies
- **Severity:** Critical | **Type:** Security | **Module:** Applications / Students / Onboarding | **Confidence:** CONFIRMED | **Launch Blocker:** Yes
- **Location:** `backend/routes/applications.js:280,352,484-487,539-583,752`; `backend/routes/students.js:255,309,362,372`; `backend/routes/dashboard.js:31-33`; `backend/routes/employees.js:1680-1697`; `backend/routes/administrativeStaff.js:136-184`; `backend/routes/pharmacies.js:257-268`; `backend/routes/doctorRoutes.js:384-394`
- **Evidence:**
  - `applications.js`, `students.js`, `dashboard.js` only filter by `createdBy` when `req.user.role === "applicant"`, allowing `employee`/`cardHolder`/`doctor`/`pharmacy` to read/modify all applications and students.
  - `complete-onboarding` (`employees.js`, `administrativeStaff.js`, `pharmacies.js`, `doctorRoutes.js`) and `applications.js`/`students.js` spread `req.body` directly into Mongoose updates.
- **How it fails:** An employee can pass `{ salaryWallet: 999999, role: "RM" }`; a staff user can pass `{ cardCommission: { enabled: true, amountPerCard: 50000 } }`; an applicant can read/edit other users' Aadhaar/PAN/bank data.
- **User Impact:** Wallet/commission fraud and cross-user PII exposure.
- **Suggested Fix:** Whitelist allowed fields explicitly (`pickAllowedFields`) and enforce `authorize("admin", "superadmin", "staff")` for global reads/writes.
- **Regression Risk:** Low | **Effort:** M

### AUD-007 — Wallet Negative-Amount Credit Bypass, `userId` vs `_id` Bug, & Withdrawal Race Conditions
- **Severity:** Critical | **Type:** Security / Bug | **Module:** Wallet & Withdrawals | **Confidence:** CONFIRMED | **Launch Blocker:** Yes
- **Location:** `backend/routes/wallet.js:186-264, 425-561`; `backend/controllers/withdrawalController.js:19-146, 195-362`
- **Evidence:**
  - `wallet.js` `/admin-deduct` (`L506,528,546`), `/admin-recharge` (`L430`), `/create-order` (`L188`) only check `.isNumeric()` with no `> 0` validation (`-1000` in `admin-deduct` credits `walletBalance`!). `/admin-recharge` (`L477`) updates `findByIdAndUpdate(employeeId)` even when matched via `userId`. Error returns at `L439,515,1705` leak MongoDB `ClientSession`s without `abortTransaction()`.
  - `withdrawalController.js:49-61` deducts `profile.salaryWallet -= amount` non-atomically **before** checking `BankAccount.findById(bankAccountId)` (`L58`). `requestStaffWithdrawal` (`L95,113`) trusts `maxAvailable` from `req.body`. `approveWithdrawal`, `rejectWithdrawal`, `revertWithdrawal` check `withdrawal.status` non-atomically.
- **How it fails:** Concurrent withdrawal requests double-spend `salaryWallet`; missing `bankAccountId` permanently destroys user balance; concurrent reject/revert double-refunds `salaryWallet`.
- **User Impact:** Direct financial loss and corrupted balances.
- **Suggested Fix:** Validate `Number(amount) > 0 && Number.isFinite(amount)`, use atomic `findOneAndUpdate({ _id, salaryWallet: { $gte: amount } }, { $inc: { salaryWallet: -amount } })` after validating bank account, and compute `maxAvailable` server-side.
- **Regression Risk:** Medium | **Effort:** M

### AUD-008 — Email Service Attaches Non-Existent `../../frontend/src/assets/JSSAogo.png`
- **Severity:** Critical | **Type:** Bug | **Module:** Notifications / Email | **Confidence:** CONFIRMED | **Launch Blocker:** Yes
- **Location:** `backend/utils/emailService.js:52, 138, 171, 201, 231, 305, 334, 404`
- **Evidence:** Resolves `../../frontend/src/assets/JSSAogo.png` and passes it to `nodemailer` `attachments`. There is no `frontend/` folder (only `admin/`, `landing/`, `superadmin/`, `backend/`).
- **How it fails:** Every MOU notification, exam assignment, meeting invite, and meeting reminder email throws `ENOENT` when `nodemailer` reads the attachment.
- **User Impact:** All automated emails silently fail.
- **Suggested Fix:** Point `logoPath` to `../../admin/src/assets/JSSAogo.png` (and guard with `fs.existsSync`), honor `FROM_EMAIL`/`FROM_NAME`, and HTML-escape interpolated user fields.
- **Regression Risk:** Low | **Effort:** S

### AUD-009 — React Rules of Hooks Violations Crashing Landing Pages
- **Severity:** Critical | **Type:** Bug | **Module:** Landing UI | **Confidence:** CONFIRMED | **Launch Blocker:** Yes
- **Location:** `landing/src/components/WhatsAppChannelFloatingIcon.jsx:10-12`; `landing/src/pages/Verificationpage.jsx:19-47`
- **Evidence:** Both components return `null` conditionally **before** calling `React.useState` / `useEffect`.
- **How it fails:** As soon as async config (`landingConfig.whatsappChannel`) or `camps` finishes loading, React throws `"Rendered more hooks than during the previous render"` and unmounts the page/app.
- **User Impact:** White-screen crash on Landing app and Verification page.
- **Suggested Fix:** Move all `useState`/`useEffect` calls above early `return null` checks.
- **Regression Risk:** Low | **Effort:** S

### AUD-010 — `AdminDashboard` Divides Real Application Stats by 10
- **Severity:** Critical | **Type:** Bug | **Module:** Admin Dashboard | **Confidence:** CONFIRMED | **Launch Blocker:** Yes
- **Location:** `admin/src/pages/AdminDashboard.jsx:74, 85, 107, 169` vs `backend/routes/dashboard.js:36-87`
- **Evidence:** `AdminDashboard.jsx` renders `Math.floor(dashboardData.stats.totalApplications / 10)`, `applicationsToday / 10`, `totalPaidApplications / 10`, and `value / 10` in the chart, while `dashboard.js` returns actual counts.
- **How it fails:** Every application metric on the Admin Dashboard is 10x too low (and shows `0` when count < 10).
- **User Impact:** Severe misreporting of business KPIs.
- **Suggested Fix:** Remove `/ 10` from all 4 places.
- **Regression Risk:** Low | **Effort:** S

### AUD-011 — `ApplicationEdit.jsx` Photo/Signature Upload Always Fails (Multer Field Name Mismatch)
- **Severity:** Critical | **Type:** Bug / Mismatch | **Module:** Application Form | **Confidence:** CONFIRMED | **Launch Blocker:** Yes
- **Location:** `admin/src/pages/ApplicationForm/ApplicationEdit.jsx:132-134`; `admin/src/utils/api.js:1820`; `backend/routes/upload.js:216`
- **Evidence:** Frontend sends `data.append("image", file)` to `/upload/feed-image`, which uses `upload.single("file")`.
- **How it fails:** Multer rejects every upload with `Unexpected field`.
- **User Impact:** Applicants and admins cannot update photos or signatures on existing applications.
- **Suggested Fix:** Change `data.append("image", file)` to `data.append("file", file)` (or use a dedicated application-upload endpoint).
- **Regression Risk:** Low | **Effort:** S

### AUD-012 — Local Disk File Uploads (`backend/uploads/`) Lost on Redeploy / Multi-Instance Scaling
- **Severity:** Critical | **Type:** Deployment | **Module:** File Storage | **Confidence:** CONFIRMED | **Launch Blocker:** Yes
- **Location:** `backend/routes/upload.js:14-50`, `claims.js:25-32`, `meetingRoutes.js:31-33`, `profileRoutes.js:19`, `letters.js:17`, `gallery.js:16`, `scroller.js:16`, `campReport.js:12`, `goalConfig.js:28`, `donationController.js:30`, `policyController.js:11`
- **Evidence:** Routes write KYC photos, signatures, claim docs, meeting attachments, and donation purpose images to local disk (`backend/uploads/`), and `meetingRoutes.js:33` uses a relative `'uploads/meetings'` path.
- **How it fails:** Any container restart, ephemeral deploy, or multi-instance PM2/load-balanced setup loses uploaded files or serves 404s.
- **User Impact:** Permanent loss of applicant documents and claim proofs.
- **Suggested Fix:** Store all uploads in Cloudinary (already configured in `middleware/upload.js`) or persistent S3/object storage with mounted persistent volume if local disk is temporary.
- **Regression Risk:** Medium | **Effort:** L

### AUD-013 — Cardholder Claim Submission IDOR & Missing Stage/Geo Auth in `claimController.js`
- **Severity:** Critical | **Type:** Security | **Module:** Claims | **Confidence:** CONFIRMED | **Launch Blocker:** Yes
- **Location:** `backend/controllers/claimController.js:92-95, 646-795, 846-850`
- **Evidence:** `submitClaim` does not verify `card.cardHolderUser.toString() === req.user.id`. `updateClaimStatus` allows any `employee` to approve/reject any claim regardless of stage or zone. `payClaim` (`L846-850`) mocks payouts (`rzp_payout_${Date.now()}`) and checks `payoutStatus` non-atomically.
- **How it fails:** Any logged-in user can file claims on another user's card with attacker bank details; any employee can approve claims out of stage.
- **User Impact:** Unauthorized claim approvals, card lockouts, and fake payout records.
- **Suggested Fix:** Verify card ownership on `submitClaim`, enforce stage/role/zone authorization in `updateClaimStatus`, and replace mocked `payClaim` with real atomic payout integration or disable until ready.
- **Regression Risk:** Medium | **Effort:** M

### AUD-014 — Non-Atomic Card Wallet Deduction & Card IDOR (`cardController.js`)
- **Severity:** Critical | **Type:** Security / Bug | **Module:** Cards | **Confidence:** CONFIRMED | **Launch Blocker:** Yes
- **Location:** `backend/controllers/cardController.js:37, 86-102, 553-622, 1069-1126`
- **Evidence:** `findByIdAndUpdate(employee._id, { $inc: { walletBalance: -CARD_PRICE } })` lacks `{ walletBalance: { $gte: CARD_PRICE } }` guard; `new Card({ ...cardData })` and `adminUpdateCard` allow mass assignment; `GET /api/cards/details/:id` (`L553`) has no ownership/role check.
- **How it fails:** Double-clicking "Issue Card" drives `walletBalance` negative; any authenticated user can read any cardholder's Aadhaar/address/DOB.
- **User Impact:** Negative wallet balances and cardholder PII breach.
- **Suggested Fix:** Add `$gte: CARD_PRICE` atomic filter, whitelist Card fields, and enforce ownership/admin check on `getCardById`.
- **Regression Risk:** Low | **Effort:** S

### AUD-015 — Non-Atomic Pharmacy Stock Deduction & Cross-Pharmacy Bill Tampering
- **Severity:** Critical | **Type:** Security / Bug | **Module:** Pharmacy | **Confidence:** CONFIRMED | **Launch Blocker:** Yes
- **Location:** `backend/controllers/pharmacyBillController.js:21-65, 151-168`
- **Evidence:** `createBill` does not check `product.pharmacyId.equals(pharmacy._id)`, `item.quantity > 0`, or `stock: { $gte: item.quantity }`, and trusts client-supplied `subTotal`, `discountAmount`, `finalAmount`. `getBillByPrescription` has no ownership check.
- **How it fails:** One pharmacy can decrement another pharmacy's stock, send negative quantities to inflate stock, or forge bill totals.
- **User Impact:** Corrupted inventory and financial/discount tampering.
- **Suggested Fix:** Scope products to `pharmacy._id`, validate `quantity > 0`, compute totals server-side, and enforce ownership on `getBillByPrescription`.
- **Regression Risk:** Low | **Effort:** M

---

## 2. High Findings

| ID | Type | Module | File:Line | Summary & Failure Mode | Confidence | Blocker |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| **AUD-016** | Security | Server / Auth | `backend/server.js:76`, `middleware/auth.js:73-88`, `routes/auth.js:263-327` | `app.set('trust proxy', true)` allows `X-Forwarded-For` spoofing to bypass Admin `allowedIPs` and JWT IP pinning. | CONFIRMED | Yes |
| **AUD-017** | Security | Auth / OTP | `backend/routes/auth.js:237-242, 593-658, 895-935, 967-1311`, `User.js:149-167` | Role leak before `bcrypt.compare` on `/login`; legacy admin OTP path skips IP/geo/`Session`; password-reset `/forgot-password` doesn't send email, uses `Math.random()`, lacks lockout/rate-limit, and doesn't revoke `Session`s. | CONFIRMED | Yes |
| **AUD-018** | Security | Admin / SuperAdmin | `backend/routes/auth.js:1387-1609, 1695-1716, 1737-1768` | `/api/auth/admin/*` allows peer admins to edit/delete/logout other admins while blocking `superadmin`; `/superadmin/sessions` leaks plaintext JWT `token`s; `PUT /superadmin/admins/:id` doesn't check `user.role === "admin"`. | CONFIRMED | Yes |
| **AUD-019** | Security | Settings / Secrets | `backend/routes/settings.js:19,36-47,88,233,273`; `backend/utils/razorpayX.js:12` | `settings.js` returns plaintext Razorpay secrets and lets `"staff"` edit gateway keys; `razorpayX.js:12` logs `{ keyId, keySecret, isTestMode }` to stdout. | CONFIRMED | Yes |
| **AUD-020** | Security | Static Files / Uploads | `backend/server.js:196-209`, `routes/upload.js:66,125`, `routes/meetingRoutes.js:44-47`, `donationController.js:1505` | `/api/files` serves `.html`/`.svg` inline without `nosniff`; `/application-file` is public; `meetingRoutes.js` has no `fileFilter`; `req.get("host")` Host header injection in persisted URLs. | CONFIRMED | Yes |
| **AUD-021** | Security | Rate Limit / DoS | `backend/server.js:151-168`, `middleware/upload.js:42-57` | No `helmet`; no rate limits on `/login`, `/forgot-password`, `/verify-otp`, `/apply`, `/upload`; `middleware/upload.js` uses 50 MB `memoryStorage()`. | CONFIRMED | Yes |
| **AUD-022** | Security | SMS | `backend/utils/smsService.js:34, 69` | Cleartext `http://nimbusit.net/api/pushsms` leaks `authkey` & OTPs; treats any HTTP 200 response as `success: true` even when gateway returns error payload. | CONFIRMED | Yes |
| **AUD-023** | Bug | WhatsApp | `backend/utils/whatsappService.js:8-9` vs `server.js:70` | Reads `WHATSAPP_API_KEY` & `WHATSAPP_PHONE_ID` at ESM import time before `dotenv.config()` runs -> `undefined` unless pre-injected by OS/PM2. | CONFIRMED | Yes |
| **AUD-024** | Deployment | Certificates / PDF | `backend/utils/donationCertificatePdf.js:222,287,539,751-754` | Uses macOS-only Devanagari fonts (renders `□□□` on Linux), lacks `--disable-dev-shm-usage`, and spawns Chromium per request with no concurrency limit. | CONFIRMED | Yes |
| **AUD-025** | Bug | Payment Retry | `landing/src/pages/JobDetail.jsx:4191-4350`, `backend/routes/applications.js:134-146` | Cancelling/failing Razorpay on Landing `JobDetail` creates a `pending` Application; clicking Submit again hits `400 Duplicate Application` deadlock, and user was never shown default password `JSSA@123`. | CONFIRMED | Yes |
| **AUD-026** | Bug / Security | PaymentSuccess & Slip | `landing/src/App.jsx:28-89`, `PaymentSuccess.jsx:137-162, 486-500`, `ApplicationSlip.jsx:65,227,236` | `/payment-success?applicationId=...` shows "Payment Successful!" without verifying `paymentStatus === "paid"`, omits remote photo/signature in PDF (`useCORS: false`), hardcodes `Complete` & `2024`, and prints broken `/fill_application_print` URL. | CONFIRMED | Yes |
| **AUD-027** | Incomplete | Admin Landing Pages | `admin/src/App.jsx:169-224`, `admin/src/pages/Landing/*` | `admin/src/pages/Landing/` is stale/diverged from `landing/src/pages/`: `Contactspage` and `Verificationpage` are fake `setTimeout` stubs returning hardcoded data (`"Rajesh Kumar"`) while still routed in `admin/src/App.jsx`. | CONFIRMED | Yes |
| **AUD-028** | Bug | Admin Routing | `admin/src/App.jsx:1106-1148` | Duplicate `/meeting/:roomId` route defined first under `staff`-only `RequireRole`, redirecting `employee` users to `/login?role=staff`. (Also duplicate `/employee/hire-team`.) | CONFIRMED | No |
| **AUD-029** | Bug | Admin API & Fallbacks | `admin/src/pages/AdminDashboard.jsx:54-60`, `MOUForm.jsx:1752,2204`, `WhatsAppChannelFloatingIcon.jsx:11`, `AdminWalletManagement.jsx:162`, `LeadManagement.jsx:191`, `AdminResignationManagement.jsx:127`, `AdminAttendance.jsx:198` | `apiRequest` never throws so `AdminDashboard` swallows errors; `MOUForm` falls back to `/health` / missing `/api`; 4 admin pages interpolate `undefined` if `VITE_API_URL` is unset. | CONFIRMED | Yes |
| **AUD-030** | Mismatch | SuperAdmin Geofence | `superadmin/src/components/ui/AdminForm.jsx:12,264` vs `backend/utils/geo.js:9-21` | UI labels geofence radius as `Radius (KM)` (default `500`), while backend computes Haversine in **meters** (`6371e3`). | CONFIRMED | No |
| **AUD-031** | Deployment | CORS / Shutdown / Bundle | `backend/server.js:123,212,312`; `backend/config/database.js:38`; `admin/vite.config.js:35` | Production CORS auto-allows `jssabhiyan.com` instead of `janarogyapariyojana.com`; `/health` doesn't check DB; no `SIGTERM` graceful shutdown; `admin` bundle is 11 MB with multi-MB unoptimized PNGs/PDFs; `backend/.env` secrets duplicated in `admin/.env` & `landing/.env` + ~40 ad-hoc scripts in `backend/`. | CONFIRMED | Yes |

---

## 3. Medium Findings

| ID | Type | Module | File:Line | Summary & Failure Mode | Confidence | Blocker |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| **AUD-032** | Bug | Refunds | `backend/routes/refunds.js:82-87, 164-171` | Duplicate JS object key `{ transactionId: txId, transactionId: { $ne: null } }` blocks all future transaction refunds; missing `isValidObjectId` and atomic `status === "Pending"` guard. | CONFIRMED | Yes |
| **AUD-033** | Bug | Scheduler | `backend/scheduler.js:14-210` | No distributed lock (multi-PM2 sends duplicate SMS/escalations); UTC date check; ignores `Attempt.notificationStatus`; `ClaimEscalationCron` misses `isDeleted` & compares String vs ObjectId. | CONFIRMED | Yes |
| **AUD-034** | Bug | Resignations | `backend/routes/resignations.js:215, 221, 231` | Uses `mongoose.models.Block` without importing `mongoose` (`ReferenceError` when filtering by block/panchayat); unbounded `/admin/all`. | CONFIRMED | No |
| **AUD-035** | Bug | Cashfree | `backend/utils/cashfree.js:99, 142, 465` vs `backend/.env.example:45` | Code reads `CASHFREE_SANDBOX === "true"` while `.env.example` documents `CASHFREE_ENV=TEST`; `verifyCashfreePayment` hardcodes production URL. | CONFIRMED | No |
| **AUD-036** | Bug | Non-Atomic Credits | `backend/routes/leads.js:354-365`, `mou.js:267-285`, `pharmacies.js:166-173`, `payoutController.js:126,185` | Non-atomic status/balance updates allow double-crediting `salaryWallet` on concurrent requests or double-dispensing prescriptions. | CONFIRMED | Yes |
| **AUD-037** | Security | ReDoS / NoSQL | `pharmacyProducts.js:32`, `payments.js:650,775`, `applications.js:230`, `students.js:242`, `location.js:422`, `qaController.js:105` | Unescaped `$regex` / `new RegExp(search)` (ReDoS), raw `req.query.status` / `req.body.state` in Mongo filters, and `$lookup` on `users` without `$project` in `qaController.js`. | CONFIRMED | No |
| **AUD-038** | Performance | Unbounded / N+1 | `claimController.js:470-514`, `wallet.js:42-48,1014`, `pharmacies.js:233`, `testResult.js:23`, `letters.js:67` | Full-collection `.find()` loads into memory to sum or paginate; `getAllClaims` runs `Employee.findOne` in a loop (N+1). | CONFIRMED | No |
| **AUD-039** | Bug | Models | `backend/models/Card.js:54`, `Transaction.js:41`, `Claim.js:66,92`, `Application.js:199` vs `Attempt.js:30` | `Card.cardId` unique index not `sparse: true` (`E11000` on multiple nulls); duplicate index on `Transaction`; mixed-case `Claim.approvalHistory.status` enum; `mouStatus` enum mismatch. | CONFIRMED | No |
| **AUD-040** | Bug | SuperAdmin UI | `superadmin/src/components/ui/AdminForm.jsx:115,127,274,285`, `superadmin/` | Submit button outside `<form>` bypasses `required` validation (causing 500 on empty password); `email`/`phone` edits silently ignored by backend; missing `vercel.json` SPA rewrite. | CONFIRMED | No |
| **AUD-041** | Bug | Landing UI | `landing/src/pages/Enquirypage.jsx:200-208`, `Jobspage.jsx:244`, `JobDetail.jsx:4321` | `Enquirypage` is a fake stub (never calls `/api/enquiries`); `Jobspage.jsx` PDF omits `.com` on emails; `JobDetail.jsx` alerts `verifyResponse.message` (`undefined`). | CONFIRMED | No |
| **AUD-042** | Incomplete | Landing Chrome | `landing/src/components/Header.jsx:34-126`, `Sidebar.jsx:29-157`, `DashboardLayout.jsx:14` | `TopBarNotification` & `TopBarMail` render unskinned "RushBasket / Kevin Larry / Right Edu Tech" template UI with dead links and broken sidebar toggle. | CONFIRMED | No |
| **AUD-043** | Bug | Admin Auth UX | `admin/src/auth/auth.js:105-108,144-163`, `AuthProvider.jsx:58-67` | Opening `/admin/dashboard` in a new tab when both `admin` and `superadmin` tokens exist resolves `session` to `null` and redirects to `/login`. | CONFIRMED | No |
| **AUD-044** | Bug | Cross-Platform / Path | `backend/routes/location.js:24-25`, `backend/controllers/qaController.js:252` | `location.js` references non-existent `../../frontend/src/data/*.json`; `qaController.js:252` writes debug file to hardcoded Windows path `C:/Users/DELL/...` (throws `ENOENT` on Linux/macOS). | CONFIRMED | No |
| **AUD-045** | Mismatch | Env Docs | `backend/.env.example` vs `cashfree.js`, `otpSecurity.js`, `jwt.js`, `add_test_funds.js` | `CASHFREE_SANDBOX`, `OTP_HMAC_SECRET`, `BACKEND_URL` undocumented; `JWT_EXPIRE`, `REFRESH_TOKEN_SECRET`, `ADMIN_JWT_SECRET`, `FROM_EMAIL`, `CASHFREE_ENV` documented but unused. | CONFIRMED | No |

---

## 4. Low Findings

| ID | Type | Module | File:Line | Summary | Confidence |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **AUD-046** | Security | JWT | `backend/utils/jwt.js:38-44` | `jwt.verify` omits `{ algorithms: ["HS256"] }`; `authenticate` queries `User.findById` twice per request (`middleware/auth.js:38,92`). | CONFIRMED |
| **AUD-047** | Bug | Role Checks | `backend/routes/testResult.js:16,92`, `announcements.js:15`, `upload.js:162`, `payments.js:754,866` | Checks `req.user.role !== "admin"` instead of including `"superadmin"`, locking out `superadmin`. | CONFIRMED |
| **AUD-048** | Bug | Custom Cert | `backend/controllers/customCertificateController.js:42` | Uses `req.admin ? req.admin._id : null` (always `null` since `authenticate` sets `req.user`). | CONFIRMED |
| **AUD-049** | Bug | Validation | `backend/utils/validation.js:18,32`, `claims.js:39`, `profileRoutes.js:26` | `isValidPhone` throws `TypeError` on non-string; multer filenames use `Date.now()` without random suffix. | CONFIRMED |
| **AUD-050** | Incomplete | Dead UI / Hardcoded | `superadmin/src/pages/Dashboard.jsx:111,195`, `Layout.jsx:149-178`, `AdminManagement.jsx:125,215`, `AdminDashboard.jsx:444-469` | Hardcoded "99.8% Optimized", "Network Load 99.9%", hardcoded Razorpay "Active", dead Search/Bell/Filter/More buttons. | CONFIRMED |
| **AUD-051** | Incomplete | Disabled / Legacy | `admin/src/App.jsx:215`, `landing/src/App.jsx:124`, `Dashboard.jsx:1-2748`, `LandingDashboard.jsx:1-7762`, `CustomCertificateManagement.jsx:8-9` | `TEMP-DISABLED: membership`; `{false && ...}` blocks; ~10,000 lines of commented-out legacy dashboards; unused npm `html2canvas`/`jsPDF` imports; 3x duplicated `dom-to-image` PDF code. | CONFIRMED |
| **AUD-052** | Bug | Dev Ports & Null Guard | `landing/src/App.jsx:103`, `admin/src/App.jsx:200`, `ApplicationView.jsx:480,512` | Swapped port console logs (`5173` vs `5174`); `candidateName.charAt(0)` without optional chaining; refunded applications still show `Download PDF`. | CONFIRMED |

---

## 5. Re-Verification of Earlier `security_audit_report.md` (`VULN-001` – `VULN-046`)

| Earlier ID | Status | Notes / Current Evidence |
| :--- | :--- | :--- |
| `VULN-001` | **STILL PRESENT** | `applications.js:115-205` (blocked at `Session` check for `admin`/`superadmin` only; succeeds for all other roles) |
| `VULN-002` – `VULN-007` | **STILL PRESENT** | `createPaper.js:641-1430`, `employees.js:90`, `questionBank.js:36`, `doctorRoutes.js:411`, `card.js:8`, `mou.js:18`, `payments.js:388,482`, `razorpay.js:86`, `payoutController.js:309`, `applications.js:484,582`, `students.js:372`, `feeStructure.js`, `blogs.js` |
| `VULN-008` | **PARTLY FIXED** | `/uploads` & `/api/uploads` (`server.js:174-194`) now set `Content-Disposition: attachment` for non-images, **but** `/api/files` (`server.js:196-209`) still serves HTML/SVG inline |
| `VULN-009` | **STILL PRESENT** | `settings.js:36-47`, `razorpayX.js:12` |
| `VULN-010` | **PARTLY FIXED** | `.gitignore` files updated, **but** `admin/.env` and `landing/.env` still hold backend secrets on disk |
| `VULN-011` | **STILL PRESENT** | `wallet.js:427-546` |
| `VULN-012` | **PARTLY FIXED** | `emailService.js` & `whatsappService.js` hardcoded fallbacks removed; `smsService.js:34-52` still HTTP + logs |
| `VULN-013` – `VULN-016` | **STILL PRESENT** | `qaController.js:105`, `location.js:422`, `server.js:76`, `auth.js:237,593,895` |
| `VULN-017` | **PARTLY FIXED** | Applicant/Employee OTP login hardened (`otpSecurity.js` + `OTP_TEST_MODE`), **but** `/forgot-password`, `/verify-otp`, `/reset-password*` & legacy admin OTP still weak |
| `VULN-018` – `VULN-020` | **PARTLY VERIFIED / STILL PRESENT** | `withdrawalController.js` & `resignations.js` confirmed; `goalConfig.js` not read in full |
| `VULN-021`, `VULN-023` – `VULN-027` | **STILL PRESENT** | `applications.js:586`, `pharmacyProducts.js:32`, `auth.js:1387-1764` |
| `VULN-028` | **PARTLY FIXED** | `*.vercel.app` removed (`server.js:123`), **but** `req.get("host")` Host header injection remains |
| `VULN-030` | **STILL PRESENT** | Missing `helmet` in `server.js` |
| `VULN-032` | **PARTLY FIXED** | JSON body limit lowered to `10mb`, rate limits added for donations/OTP login; `/login`, `/apply`, `/forgot-password` & 50 MB multer `memoryStorage` remain |
| `VULN-036` – `VULN-038`, `VULN-040`, `VULN-043`, `VULN-044`, `VULN-046` | **STILL PRESENT** | `database.js:15,38`, `applications.js:124`, `STATIC_ADMIN.md`, `nimbus_debug.log`, `scheduler.js`, `qaController.js:252`, `jwt.js:40` |
| `VULN-022`, `029`, `031`, `033`–`035`, `039`, `041`, `042`, `045` | **NEEDS VERIFICATION** | Either outside inspected line ranges or requires runtime verification |
