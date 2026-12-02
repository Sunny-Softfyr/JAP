# Pre-Deployment Audit & Production Readiness Report — Jan Arogya Pariyojana (`e:\JAP`)

**Audit Date:** 2026-12-02  
**Audit Type:** Strictly Read-Only Comprehensive Pre-Deployment & Production Readiness Audit  
**Repository Root:** `e:\JAP` (`landing`, `admin`, `superadmin`, `backend`)  

---

## A. Executive Summary

- **Overall Deployment Readiness Percentage:** **34%**
- **Current Deployment Status:** **NOT READY**
- **Total Critical Deployment Blockers:** **8**
- **Total High-Priority Issues:** **11**
- **Total Medium-Priority Issues:** **8**
- **Total Low-Priority Issues:** **5**
- **Can the project safely be deployed in its current condition?** **No.**

### Scoring Method & Unverified Areas
The **34%** readiness score is derived from weighted, evidence-backed checks across 8 operational categories:
1. **Frontend Production Builds (15%):** All 3 Vite apps (`landing`, `admin`, `superadmin`) compiled cleanly (`15/15`).
2. **Backend Syntax & Startup Architecture (10%):** `server.js` ESM syntax verified, `connectDB` fail-fast verified; CORS domain mismatch (`jssabhiyan.com` vs `janarogyapariyojana.com`) & missing process handlers deduct points (`6/10`).
3. **Environment & Deployment Config (10%):** `.gitignore` & lockfiles present, `vercel.json` present for `landing`/`admin` but missing for `superadmin`, frontend `.env` files contain backend secrets (`4/10`).
4. **Authentication & Access Control (20%):** Strong passwordless OTP HMAC (`otpSecurity.js`) & Donation RBAC, but unauthenticated `createPaper.js` PII/delete routes, unauthenticated `/api/employees/trigger-heal`, and broken RBAC on `card.js`, `blogs.js`, `feeStructure.js` (`2/20`).
5. **Payment & Financial Integrity (20%):** Donation Razorpay verification/webhook is strong, but `applications.js` mass-assignment, `payments.js` unbound `/verify` + fail-open `/webhook`, `mou.js` client-controlled `amount`, and `payoutController.js` fail-open webhook are critical blockers (`3/20`).
6. **File Storage & Upload Security (10%):** Local `backend/uploads/` storage will be wiped on ephemeral hosts; `/api/upload/application-file` is unauthenticated 50MB without magic-byte checks (`2/10`).
7. **Code Quality & Bundle Performance (10%):** 0 Linux case-sensitivity import mismatches (`+`), but `landing`/`admin`/`superadmin` all fail ESLint (`38`, `394`, `41` errors respectively, including React conditional-hook & `no-undef` errors), `admin` emits a `10.5 MB` JS chunk, and `7.96 MB` PNG / `4.2 MB` PDF assets slow initial loads (`2/10`).
8. **Database & Dependency CVEs (5%):** MongoDB Atlas schema indexes & TLS verified; **dependency CVEs (`npm audit`) could not be verified** offline (`0/5` verified).

**Unverified Areas (Excluded from Pass Credit):** `npm audit` CVE scan (no outbound network to `registry.npmjs.org`), live hosting target (VPS vs PaaS ephemeral disk), live Razorpay Dashboard webhook URL/secret alignment, and live MongoDB Atlas firewall/backup configuration.

### Main Reasons Supporting the Verdict
1. **Critical Security & Financial Bypasses:** Unauthenticated PII/exam/delete routes (`createPaper.js`), unauthenticated DB mutation (`/api/employees/trigger-heal`), mass-assignment `paymentStatus` bypass (`PUT /api/applications/:id`), unbound payment verification (`payments.js`), client-controlled MOU amount (`mou.js`), fail-open webhooks (`payments.js`, `payoutController.js`), and broken RBAC on `card.js`/`blogs.js`/`feeStructure.js`.
2. **Production Domain CORS Mismatch:** `backend/server.js:123` auto-allows `jssabhiyan.com`, **not** `janarogyapariyojana.com` — unless `CORS_ALLOWED_ORIGINS` is manually populated with all `janarogyapariyojana.com` origins, production API calls will fail with `403 CORS Error`.
3. **Missing `superadmin/vercel.json` & Frontend Lint/Asset Risks:** Refreshing nested routes in `superadmin` on Vercel/static hosting will 404; `superadmin/src/services/api.js` falls back to `http://localhost:5000/api`; `admin` produces a `10.5 MB` JS bundle and has `ReExam.jsx` `no-undef` (`loadUnassigned`) and React conditional-hook lint errors.

---

## B. Detected Project Architecture

| Application | Path | Framework & Versions | Build Command & Output | Dev Port / Prod Entry |
|---|---|---|---|---|
| **Backend API** | `e:\JAP\backend` | Node.js ESM (`v22.17.0` local), Express `^4.18.2`, Mongoose `^8.23.0`, Razorpay `^2.9.6`, Cloudinary `^2.9.0`, Multer `^2.1.1`, Puppeteer `^24.39.1`, `node-cron` `^4.2.1` | No build step | `PORT` (default `3006`; local `.env` `3005`) / `npm start` (`node server.js`) |
| **Public Landing** | `e:\JAP\landing` | React `^19.x`, Vite `7.1.4`, React Router `^7.x`, Tailwind | `npm run build` → `landing/dist/` | Dev `5173` / Static SPA (`vercel.json` present) |
| **Admin / Staff / Applicant Portal** | `e:\JAP\admin` | React `^19.x`, Vite `7.1.4`, React Router, `@videosdk.live/react-sdk`, DOMPurify, Tailwind | `npm run build` → `admin/dist/` | Dev `5174` / Static SPA (`vercel.json` present) |
| **Superadmin Portal** | `e:\JAP\superadmin` | React `^19.x`, Vite `8.0.10`, React Router, Axios, Tailwind | `npm run build` → `superadmin/dist/` | Dev `5175` / Static SPA (`vercel.json` **missing**) |

- **Database:** MongoDB Atlas (`mongodb+srv://...`, database `jan_arogya_db`, Mongoose ODM across 60+ models).
- **Package Manager & Lockfiles:** `npm` with `package-lock.json` present in all 4 directories (`backend`, `landing`, `admin`, `superadmin`).
- **External Integrations:** Razorpay & RazorpayX (payments, donations, payouts), Cloudinary (media helpers), Nimbus IT HTTP SMS (`http://nimbusit.net/api/pushsms`), SMTP (`nodemailer`), VideoSDK (`@videosdk.live/react-sdk`), WhatsApp Cloud API (`WHATSAPP_*` env vars), Cashfree (`CASHFREE_*` legacy/configured env vars).
- **Inter-App Communication:** All 3 React SPAs communicate over HTTPS JSON REST APIs with `backend/server.js` using `VITE_API_URL` (plus `VITE_ACCOUNT_URL` / `VITE_LANDING_URL` cross-portal login redirects).

---

## C. Module-Wise Deployment Readiness

| Module | Readiness % | Verification Status | Issues Found | Deployment Impact |
|---|---|---|---|---|
| **Public Landing (`landing`)** | 65% | Build Passed / Lint Failed (`38` errors) | Conditional React hooks (`WhatsAppChannelFloatingIcon.jsx`, `Dashboard.jsx`), `7.96 MB` image + `4.2 MB` PDF, `localhost:3005` fallbacks | Builds & serves, but heavy assets & conditional hook lint errors |
| **Admin / User Portal (`admin`)** | 40% | Build Passed / Lint Failed (`394` errors) | `10.5 MB` single JS bundle, `ReExam.jsx` `loadUnassigned` `no-undef`, `BlogDetail.jsx` unsanitized `dangerouslySetInnerHTML`, `/api` fallback | Slow initial load; runtime ReferenceError in `ReExam`; XSS risk |
| **Superadmin Portal (`superadmin`)** | 50% | Build Passed / Lint Failed (`41` errors) | Missing `vercel.json` SPA rewrite, `localhost:5000/api` fallback, React hook declaration-order errors | Direct URL refresh 404s on static hosts; broken API if `VITE_API_URL` unset |
| **Auth & Sessions (`auth.js`, `middleware/auth.js`)** | 55% | Code Inspected | `OTP_TEST_MODE` safe only if `NODE_ENV=production`, `/login` unthrottled, `trust proxy: true` IP spoofing, `"JSSA@123"` & DOB default passwords | Brute-force & IP-allowlist bypass risk |
| **Applications & Payments (`applications.js`, `payments.js`, `mou.js`)** | 15% | Code Inspected | Mass-assignment `paymentStatus` bypass, unbound `/verify`, client-controlled MOU amount, fail-open `/webhook` | **Critical financial & payment bypass** |
| **Donations (`donations.js`, `donationController.js`)** | 90% | Code Inspected | Strong HMAC `timingSafeHexCompare`, fail-closed webhook, server bounds, `adminGuard` | Ready for production (ensure live Razorpay & webhook secret) |
| **Exam / CreatePaper (`createPaper.js`)** | 10% | Code Inspected | `router.use(authenticate)` at line 1466 leaves lines 409–1463 public (PII, questions, SMS, attempt deletes, migration) | **Critical unauthenticated data breach** |
| **Health Cards (`card.js`, `cardController.js`)** | 15% | Code Inspected | Missing `authorize` on `/list`, `/export-csv`, `/admin/*`; any user can read/edit/delete any card & linked `User` | **Critical IDOR & destructive RBAC flaw** |
| **Employees, Staff & Payouts (`employees.js`, `payoutController.js`)** | 25% | Code Inspected | Unauthenticated `GET /api/employees/trigger-heal`; fail-open payout webhook | **Critical unauthenticated DB mutation** |
| **File Uploads & Storage (`upload.js`, `server.js`)** | 25% | Code Inspected | Unauth 50MB `/application-file`, extension preserved, local `backend/uploads/` ephemeral on PaaS | XSS hosting risk & file loss on redeploy |
| **Database (`database.js`, Models)** | 65% | Code Inspected + Read-Only Query | Good indexes & TLS; plaintext Aadhaar/PAN/bank fields, `User.toJSON` keeps OTP fields, ~25 ad-hoc root scripts | PII exposure risk on breach |

---

## D. Complete Issue Report

### Critical Deployment Blockers

| ID | Issue Title | App / Module | File & Line Reference | Evidence & Root Cause | Deployment Impact | Recommended Fix & Effort | Mandatory? |
|---|---|---|---|---|---|---|---|
| **DEP-001** | Unauthenticated PII, Exam Content & Delete Routes | Backend / `createPaper` | `backend/routes/createPaper.js:409-1466` | `router.use(authenticate)` is at line 1466; all routes above it (including `/details/:id`, `/:id/attempts`, `DELETE /:id/attempts/:applicationId`, `/notify-manual`, `/dev/migrate-reschedules`) are public | Public exfiltration of candidate PII & exam banks, unauthorized SMS, attempt deletion | Move `router.use(authenticate)` & `authorize(...)` above line 409; remove dev migration route (1 hr) | **Yes** |
| **DEP-002** | Unauthenticated Employee DB Mutation | Backend / `employees` | `backend/routes/employees.js:90` | `GET /api/employees/trigger-heal` lacks `authenticate` and `authorize` and mutates `Employee` records | Any external request/crawler mutates employee designations/roles | Remove route or restrict to `POST` + `authorize(["superadmin"])` (15 min) | **Yes** |
| **DEP-003** | Mass-Assignment Payment Bypass in Application Update | Backend / `applications` | `backend/routes/applications.js:550-584` | `PUT /api/applications/:id` deletes only `req.body.status` and runs `Object.assign(application, req.body)` | Applicants can set `paymentStatus: "paid"` without paying | Whitelist editable fields instead of `Object.assign` (1–2 hrs) | **Yes** |
| **DEP-004** | Unbound Payment Verification & Unauth Order Linking | Backend / `payments` | `backend/routes/payments.js:225-533` | `/create-order` & `/verify` allow unauth calls without verifying `orderId === application.orderId` or server-verified fee amount | Attacker can reuse a low-value payment signature to mark another application `"paid"` | Require auth/signed token, bind `orderId` & verify amount server-side (4–6 hrs) | **Yes** |
| **DEP-005** | Client-Controlled MOU Amount & Missing Ownership Check | Backend / `mou` | `backend/routes/mou.js:16-120, 300-360` | `/submit` uses `req.body.amount` directly and mutates any `applicationId` without checking `createdBy` | Users can pay ₹1 for MOU or hijack another user's application | Compute fee server-side from `FeeStructure` and verify ownership (2 hrs) | **Yes** |
| **DEP-006** | Missing RBAC on Jan Arogya Cards (IDOR & User Deletion) | Backend / `card` | `backend/routes/card.js:1-27`, `backend/controllers/cardController.js:553-561, 1096-1167` | `router.use(authenticate)` only; `getCardById`, `adminUpdateCard`, `adminDeleteCard` have zero role checks | Any logged-in `applicant`/`cardHolder` can read Aadhaar/PII or delete any card & `User` | Add `authorize(["admin","superadmin","staff"])` on admin/list routes & ownership checks (1 hr) | **Yes** |
| **DEP-007** | Missing RBAC on Blogs + Unsanitized `dangerouslySetInnerHTML` | Backend & Admin / `blogs` | `backend/routes/blogs.js:33-90`, `admin/src/pages/BlogDetail.jsx:95` | `POST /api/blogs` has an empty role check; `PUT`/`DELETE` have none; `BlogDetail.jsx` renders raw HTML | Any authenticated user can inject Stored XSS to steal admin `localStorage` JWTs | Enforce `authorize(["admin","superadmin","staff"])` & sanitize with `DOMPurify` (1–2 hrs) | **Yes** |
| **DEP-008** | Fail-Open Payment & Payout Webhooks | Backend / `payments`, `payout` | `backend/routes/payments.js:25-42`, `backend/controllers/payoutController.js:304-320` | Both skip HMAC check when secret or signature is missing and use `!==` instead of `timingSafeEqual` | Forged webhook requests can mark applications paid or falsify payouts | Fail closed (`503`/`400`) and use `crypto.timingSafeEqual` (30 min) | **Yes** |

### High-Priority Issues

| ID | Issue Title | App / Module | File & Line Reference | Evidence & Root Cause | Deployment Impact | Recommended Fix & Effort | Mandatory? |
|---|---|---|---|---|---|---|---|
| **DEP-009** | CORS Production Domain Mismatch (`jssabhiyan.com` vs `janarogyapariyojana.com`) | Backend / `server.js` | `backend/server.js:123` | Auto-allow checks `jssabhiyan.com`, while frontends use `janarogyapariyojana.com` | Production API calls fail with `403 CORS Error` if `CORS_ALLOWED_ORIGINS` misses any subdomain | Update auto-allow or strictly configure all `https://` `janarogyapariyojana.com` origins in `CORS_ALLOWED_ORIGINS` (15 min) | **Yes** |
| **DEP-010** | Unauthenticated 50MB File Upload + Extension Preservation | Backend / `upload` | `backend/routes/upload.js:66-113`, `middleware/upload.js:18-57` | `/application-file` has no auth/rate-limit, trusts `file.mimetype`, preserves `.html`/`.svg` extensions served statically | Stored XSS on API origin & disk exhaustion | Require auth/token, check magic bytes, cap size ≤5MB, disallow HTML/SVG (3–4 hrs) | **Yes** |
| **DEP-011** | `trust proxy: true` Allows IP Spoofing | Backend / `server.js` | `backend/server.js:76`, `middleware/rateLimit.js:19`, `routes/auth.js:263-284` | Express trusts arbitrary `X-Forwarded-For` headers | Bypass of OTP rate limits and `admin` `allowedIPs` restrictions | Set `app.set('trust proxy', 1)` matching reverse proxy hops (15 min) | **Yes** |
| **DEP-012** | Plaintext Razorpay Secrets Returned in API | Backend / `settings` | `backend/routes/settings.js:33-54` | `GET /api/settings` returns live/test Razorpay & RazorpayX secrets to `admin`/`superadmin`/`staff` | Secret exfiltration via compromised `staff` account or XSS | Mask secrets in API responses; restrict edits to `superadmin` (1 hr) | **Yes** |
| **DEP-013** | Missing RBAC on `FeeStructure` & Permissive `Students` | Backend | `backend/routes/feeStructure.js:8-79`, `backend/routes/students.js:235-360` | `feeStructure.js` has no role checks; `students.js` only restricts `applicant` role | Any user can alter fees; `cardHolder`/`employee` can enumerate students | Add `authorize(["admin","superadmin","staff"])` (1 hr) | **Yes** |
| **DEP-014** | Hardcoded `"JSSA@123"` & DOB Default Passwords + Unvalidated Job Deadline | Backend / `applications`, `card` | `backend/routes/applications.js:35-214`, `controllers/cardController.js:66-74` | New applicants get `"JSSA@123"` (returned in JSON); `cardHolder` gets DOB; `/apply` doesn't check `JobPosting` active/deadline | Account takeover & applications to closed jobs | Use OTP-only onboarding / random tokens; validate `JobPosting` `status` & `lastDate` (3–4 hrs) | **Yes** |
| **DEP-015** | Missing `helmet` HTTP Security Headers | Backend / `server.js` | `backend/server.js:70-125` | No CSP, HSTS, `X-Frame-Options`, `X-Content-Type-Options`, or `Referrer-Policy` | Clickjacking, MIME-sniffing, and wider XSS impact | Add `helmet()` middleware (30 min) | **Yes** |
| **DEP-016** | Plain HTTP SMS Gateway & Unthrottled `/login` | Backend / `sms`, `auth` | `backend/utils/smsService.js:34-45`, `routes/auth.js:230-260, 1011` | `http://nimbusit.net/api/pushsms` sends auth key & OTPs over HTTP; `/login` & legacy reset lack rate limits | Cleartext OTP/key interception & brute-force login | Switch Nimbus to HTTPS; add `createRateLimiter` to `/login` & reset routes (2–3 hrs) | **Yes** |
| **DEP-017** | Missing `superadmin/vercel.json` & `localhost:5000` Fallback | Superadmin | `superadmin/vercel.json` (missing), `superadmin/src/services/api.js:3` | No SPA rewrite file for `superadmin`; fallback URL is `http://localhost:5000/api` | Page refresh on nested `/superadmin` routes returns 404; broken API if `VITE_API_URL` omitted | Add `superadmin/vercel.json` (or Nginx `try_files`) & set `VITE_API_URL` at build (15 min) | **Yes** |
| **DEP-018** | Ephemeral Local File Storage Risk (`backend/uploads/`) | Backend / Storage | `backend/server.js:171-209`, `controllers/donationController.js:30`, `claimController.js:863`, `policyController.js:11` | Uploaded ads, claims, policies, donation purpose images, meeting files, and attendance selfies write to local `backend/uploads/` | On PaaS containers without persistent volumes, all uploads are lost on restart/redeploy | Deploy backend on persistent disk/volume (VPS + PM2) or route uploads to Cloudinary (Config/Ops) | **Yes (Env-dependent)** |
| **DEP-019** | `ReExam.jsx` Undefined Reference (`loadUnassigned`) & Conditional React Hooks | Admin & Landing | `admin/src/pages/ReExam/ReExam.jsx:614`, `landing/src/components/WhatsAppChannelFloatingIcon.jsx:12`, `landing/src/pages/Dashboard.jsx:4535`, `Verificationpage.jsx:35` | ESLint caught `no-undef` (`loadUnassigned`) and `react-hooks/rules-of-hooks` conditional hooks | Runtime `ReferenceError` in ReExam and potential React hook mismatch crashes | Fix `loadUnassigned` in `ReExam.jsx` & move hooks above early returns (1 hr) | **Yes** (`ReExam`), **No** (hooks if guarded) |

### Medium-Priority Issues

| ID | Issue Title | App / Module | File & Line Reference | Evidence & Root Cause | Deployment Impact | Recommended Fix & Effort | Mandatory? |
|---|---|---|---|---|---|---|---|
| **DEP-020** | Backend Secrets Present in Frontend `.env` Files | Landing & Admin Config | `landing/.env`, `admin/.env` | Both contain `JWT_SECRET`, `MONGODB_URI`, `CLOUDINARY_API_SECRET`, `SMTP_PASS`, `CASHFREE_SECRET_KEY`, `NIMBUS_AUTH_KEY` | Vite does not bundle non-`VITE_*` vars, but storing backend secrets in frontend `.env` risks accidental exposure | Strip non-`VITE_*` vars from `landing/.env` and `admin/.env` (15 min) | **Yes (Ops)** |
| **DEP-021** | Heavy Initial Bundles & Uncompressed Media Assets | Admin & Landing | `admin/dist/assets/index-*.js` (`10.5 MB`), `donation-*.png` (`7.96 MB`), `broucher-*.pdf` (`4.2 MB`) | No route-level `React.lazy()` splitting in `admin`; uncompressed PNGs/PDFs bundled in `dist/assets/` | Slow initial load on mobile networks (10+ MB JS + 8 MB PNG) | Add `React.lazy()` code-splitting & compress PNG/PDF assets (4–8 hrs) | No |
| **DEP-022** | Additional Mutating Routes Without Inline `authorize(...)` | Backend | `campReport.js`, `doctorRoutes.js`, `gallery.js`, `employees.js`, `goalConfig.js` | Pattern scan found mutating endpoints relying on `authenticate` + ad-hoc handler checks | Potential privilege escalation in secondary modules | Standardize `authorize(...)` middleware on all admin routes (4–6 hrs) | No (spot-verify P1) |
| **DEP-023** | Unescaped `$regex` Queries (ReDoS) | Backend | `cardController.js:375-380`, `routes/enquiries.js:47-51`, `routes/students.js:247-251` | `search` query passed directly into `$regex` | Crafted regex strings can spike MongoDB CPU | Escape regex metacharacters with shared helper (30 min) | No |
| **DEP-024** | `User.toJSON` & Plaintext Aadhaar/PAN/Bank Storage | Backend / Models | `backend/models/User.js:170-174`, `Application.js`, `Card.js`, `Employee.js` | `User.toJSON` strips only `password` (not `otp`/`loginOtpHash`); Aadhaar/PAN/bank stored in plaintext | Accidental OTP hash leakage & unencrypted sensitive IDs in DB | Strip OTP fields in `toJSON` + `select: false`; mask Aadhaar in responses (4 hrs) | No |
| **DEP-025** | `localStorage` JWT Storage Across Frontends | Landing, Admin, Superadmin | `admin/src/auth/auth.js:38`, `superadmin/src/services/api.js:15` | Auth tokens stored in `localStorage` | Any XSS immediately yields full token theft | Migrate to `HttpOnly` cookies long-term (1–2 days) | No |
| **DEP-026** | Unhandled Promise Rejections / Process Handlers & Raw Error Messages | Backend | `backend/server.js:293-297` | Returns `error.message` directly; no `unhandledRejection` / `uncaughtException` handlers | Stack/internal error leakage & unlogged crashes | Mask 500 messages in prod; add global process handlers (1 hr) | No |
| **DEP-027** | Ad-Hoc Root Test/Mutation Scripts in `backend/` | Backend | `backend/add_test_funds.js`, `deduct_wallet.js`, `getTestLogins.js`, `seed_employees.js`, `updateRole.js` | ~25 ad-hoc scripts sit directly in `backend/` | Risk of accidental execution in production | Move to `backend/scripts/` or exclude from prod deploy (30 min) | No |

### Low-Priority Issues

| ID | Issue Title | App / Module | File & Line Reference | Evidence | Recommended Fix | Mandatory? |
|---|---|---|---|---|---|---|
| **DEP-028** | ESLint Unused Vars & Missing Hook Dependencies | Landing, Admin, Superadmin | `landing` (`38` errors/`5` warnings), `admin` (`394`/`119`), `superadmin` (`41`/`0`) | Unused imports/vars & missing `useEffect` deps | Clean up lint warnings/errors incrementally | No |
| **DEP-029** | Duplicate Mongoose Schema Indexes (`email`, `phone`) | Backend | `backend/models/User.js` (runtime warning observed in backend log) | Mongoose warns on duplicate index declaration for `{email:1}` and `{phone:1}` | Remove duplicate `index: true` / `schema.index()` | No |
| **DEP-030** | In-Memory Rate Limiter Resets on Restart | Backend | `backend/middleware/rateLimit.js` | Uses JS `Map` | Acceptable for single-node; use Redis if clustered | No |
| **DEP-031** | Legacy `localhost:5000` / `localhost:3005` Fallbacks | Landing, Admin, Superadmin | `superadmin/src/services/api.js:3`, `landing/src/pages/Dashboard.jsx:4635` | Dev fallback strings when `VITE_API_URL` is unset | Ensure `VITE_API_URL` is always set during production builds | No |
| **DEP-032** | Minor Hardcoded `PORT` Mismatch Default (`3006` vs `3005`) | Backend | `backend/server.js:73` vs `landing/src/context/LandingConfigContext.jsx:13` | `server.js` defaults to `3006`, frontends default to `3005` | Explicitly set `PORT` in backend `.env` and `VITE_API_URL` in builds | No |

---

## E. Mandatory Pre-Deployment Fixes

1. **Fix `createPaper.js` (`DEP-001`) & `employees.js` (`DEP-002`):** Without this, unauthenticated users can dump applicant PII/exam questions, delete exam attempts, and mutate employee roles.
2. **Fix Payment, MOU & Webhook Integrity (`DEP-003`, `DEP-004`, `DEP-005`, `DEP-008`):** Without this, applicants can mark applications paid via mass assignment, reuse signatures, pay ₹1 for MOU, or forge payment/payout webhooks.
3. **Fix Broken RBAC (`DEP-006`, `DEP-007`, `DEP-013`):** Without this, any logged-in user can delete Jan Arogya cards/`User` accounts, alter fee structures, or inject Stored XSS via blogs.
4. **Fix Production CORS Domain (`DEP-009`) & `superadmin/vercel.json` (`DEP-017`):** Without this, `janarogyapariyojana.com` API calls will fail with `403 CORS Error` and `superadmin` nested routes will 404 on refresh.
5. **Harden Proxy, Upload, Secrets & Security Headers (`DEP-010`, `DEP-011`, `DEP-012`, `DEP-014`, `DEP-015`, `DEP-016`):** Prevents IP allowlist/rate-limit spoofing, Razorpay secret leakage, unauth HTML/SVG XSS uploads, HTTP SMS interception, and hardcoded `"JSSA@123"` / DOB account takeovers.
6. **Clean Frontend `.env` Files (`DEP-020`), Fix `ReExam.jsx` (`DEP-019`), & Confirm Upload Persistence (`DEP-018`):** Ensures no backend secrets sit in frontend `.env` files, `ReExam` doesn't crash, and `backend/uploads/` is on persistent storage.

---

## F. Optional Post-Deployment Improvements

- Code-split `admin` (`React.lazy`) to shrink the `10.5 MB` JS bundle and compress `7.96 MB` PNG / `4.2 MB` PDF assets (`DEP-021`).
- Audit and standardize `authorize(...)` on secondary modules (`DEP-022`), escape `$regex` queries (`DEP-023`), strip OTP fields in `User.toJSON` & mask Aadhaar (`DEP-024`), migrate JWTs to `HttpOnly` cookies (`DEP-025`), suppress raw 500 `error.message` (`DEP-026`), clean up ESLint errors (`DEP-028`), and remove duplicate Mongoose indexes (`DEP-029`).

---

## G. Production Environment Requirements

### Environment Variables Table

| Variable Name | Application | Purpose | Required/Optional | Current Status | Production Configuration Required |
|---|---|---|---|---|---|
| `PORT` | Backend | HTTP listen port | Required | Set in `.env` | Set to reverse-proxy target port (e.g. `3005`) |
| `NODE_ENV` | Backend | Disables `OTP_TEST_MODE`, enables prod CORS | Required | Set in `.env` | Must be `production` |
| `OTP_TEST_MODE` | Backend | Test OTP `"123456"` switch | Required | Set in `.env` (`true` in dev) | Must be `false` (and `NODE_ENV=production`) |
| `DEV_OTP_BYPASS` | Backend | Legacy dev OTP flag | Optional | Set in `.env` | Set `false` or remove |
| `MONGODB_URI` | Backend | MongoDB Atlas connection string | Required | Set in `.env` | Production Atlas cluster URI with TLS & IP allowlist |
| `JWT_SECRET` | Backend | Signs & verifies JWTs (throws if missing) | Required | Set in `.env` | Unique 32+ byte random secret |
| `CORS_ALLOWED_ORIGINS` | Backend | Comma-separated allowed origins | Required | Set in `.env` | All prod `https://` domains (`janarogyapariyojana.com`, `profile.`, `admin.`, `superadmin.`) |
| `FRONTEND_URL` / `LANDING_URL` | Backend | Legacy CORS + redirect URLs | Optional/Rec. | `FRONTEND_URL` set | Production dashboard & landing `https://` URLs |
| `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` | Backend | Razorpay orders/verify (or DB Settings) | Required | In `.env.example` / DB | Live `rzp_live_*` keys |
| `RAZORPAY_WEBHOOK_SECRET` | Backend | Verifies payment/payout/donation webhooks | Required | Set in `.env` | Live Razorpay Dashboard webhook secret |
| `RAZORPAYX_ACCOUNT_NUMBER` | Backend | Payout source account | Conditional | Set in `.env` | Live RazorpayX account (if payouts used) |
| `CLOUDINARY_CLOUD_NAME`, `API_KEY`, `API_SECRET` | Backend | Cloudinary media uploads | Conditional | Set in `.env` | Production Cloudinary credentials |
| `NIMBUS_USER_ID`, `AUTH_KEY`, `SENDER_ID`, `ENTITY_ID`, `*_TEMPLATE_ID` | Backend | DLT SMS & OTP delivery | Required | Set in `.env` | Live DLT-approved Nimbus credentials |
| `SMTP_HOST`, `PORT`, `SECURE`, `USER`, `PASS` | Backend | Email delivery (`nodemailer`) | Conditional | Set in `.env` | Production SMTP credentials |
| `VIDEOSDK_API_KEY`, `VIDEOSDK_SECRET_KEY` | Backend | Video meeting rooms | Conditional | Set in `.env` | Production VideoSDK keys |
| `WHATSAPP_API_KEY`, `PHONE_ID`, `WABA_ID` | Backend | WhatsApp Cloud API | Conditional | Set in `.env` | Production Meta WhatsApp credentials |
| `VITE_API_URL` | Landing, Admin, Superadmin | Build-time API base URL | **Required (Build-time)** | Set in `.env` | `https://api.janarogyapariyojana.com/api` (no localhost!) |
| `VITE_LANDING_URL` / `VITE_ACCOUNT_URL` | Admin / Landing | Cross-portal navigation links | Optional/Rec. | `VITE_LANDING_URL` in admin | Production `https://` portal URLs |

- **Runtime & Hosting:** Node.js `v20+`/`v22` LTS, Linux or Windows VPS with persistent disk (for `backend/uploads/`), PM2/systemd for `node server.js`, Nginx/Cloudflare reverse proxy with HTTPS/SSL (`443` -> backend `PORT`), and static CDN/Vercel hosting for `landing/dist`, `admin/dist`, `superadmin/dist`. *(Exact hosting provider was not specified in repo beyond `vercel.json` in `landing` & `admin`.)*

---

## H. Build & Verification Results

| Application | Command Executed | Result | Errors / Warnings | Deployment Impact |
|---|---|---|---|---|
| **Landing (`landing`)** | `npm --prefix "e:\JAP\landing" run build` | **Verified & Passed** (`11.22s`) | Chunk >500 kB (`index.js` `1.33 MB`), `donation.png` (`7.96 MB`), `broucher.pdf` (`4.20 MB`) | Builds cleanly; large media assets |
| **Admin (`admin`)** | `npm --prefix "e:\JAP\admin" run build` | **Verified & Passed** (`1m 20s`) | Massive `index.js` (`10.50 MB` / `2.02 MB` gzip), `api.js` mixed static/dynamic import, `@videosdk.live` comment warning | Builds cleanly; slow first load |
| **Superadmin (`superadmin`)** | `npm --prefix "e:\JAP\superadmin" run build` | **Verified & Passed** (`3.78s`) | Chunk >500 kB (`index.js` `519.41 kB`) | Builds cleanly; missing `vercel.json` |
| **Landing Lint** | `npm --prefix "e:\JAP\landing" run lint` | **Verified & Failed** | 43 problems (`38` errors, `5` warnings): conditional hooks, unused vars | Conditional hook bugs should be fixed |
| **Admin Lint** | `npm --prefix "e:\JAP\admin" run lint` | **Verified & Failed** | 513 problems (`394` errors, `119` warnings): `ReExam.jsx` `loadUnassigned` `no-undef`, unused vars | `ReExam.jsx` `no-undef` is a runtime crash bug |
| **Superadmin Lint** | `npm --prefix "e:\JAP\superadmin" run lint` | **Verified & Failed** | 41 errors: unused vars, `set-state-in-effect`, declaration order | Non-blocking for Vite build |
| **Backend Syntax** | `node --check "e:\JAP\backend\server.js"` & `jobPostings.js` | **Verified & Passed** | 0 syntax errors | Entry point & routes parse cleanly |
| **Linux Case-Sensitivity** | Node relative-import case scan (`backend`, `landing`, `admin`, `superadmin`) | **Verified & Passed** | `CASE_MISMATCHES: 0` | Safe for Linux filesystems |
| **Dependency CVEs** | `npm --prefix "e:\JAP\backend" audit --omit=dev --json` | **Not Verified** | Network blocked (`ENOTFOUND registry.npmjs.org`) | Run `npm audit` in CI/online machine before deploy |

---

## I. Project-Specific Deployment Checklist

1. **Pre-Deployment Fixes:** Resolve `DEP-001` through `DEP-020` (security blockers, `CORS` `janarogyapariyojana.com`, `superadmin/vercel.json`, `ReExam.jsx` `loadUnassigned`, strip backend secrets from `landing/.env` & `admin/.env`).
2. **Server Preparation:** Provision Node.js `v20+`/`v22`, PM2, Nginx/reverse proxy, and persistent disk for `backend/uploads/`.
3. **Environment Configuration:** Set `NODE_ENV=production`, `OTP_TEST_MODE=false`, unique `JWT_SECRET`, production `MONGODB_URI`, `CORS_ALLOWED_ORIGINS`, live Razorpay/Nimbus/Cloudinary/SMTP/VideoSDK keys, and `VITE_API_URL` for all 3 frontend builds.
4. **Database Configuration:** Restrict MongoDB Atlas IP access list to backend server IP, enable automated backups, and verify `active` JobPostings/Settings/Admin accounts.
5. **Frontend Production Builds:** Run `npm ci && npm run build` in `landing`, `admin`, `superadmin` with production `VITE_*` env vars and deploy `dist/` with SPA rewrites.
6. **Backend Startup:** Run `npm ci --omit=dev` in `backend`, transfer any existing `uploads/`, start `node server.js` under PM2, and verify `OTP_TEST_MODE` warning is absent.
7. **Domain & HTTPS Configuration:** Configure SSL certificates (HTTPS) for `janarogyapariyojana.com`, `profile.`, `admin.`, `superadmin.`, and `api.`.
8. **External Integrations:** Configure live Razorpay webhook URLs (`/api/donations/webhook`, `/api/payments/webhook`, `/api/payouts/webhook`) and verify DLT SMS delivery over HTTPS.
9. **Post-Deployment Smoke Testing:** Verify homepage vacancies/donations, OTP login, application submission + ₹10 live test donation/webhook, PDF download, and admin/superadmin route refresh.
10. **Backup & Rollback Preparation:** Snapshot MongoDB Atlas + `backend/uploads/` + previous `dist/` builds before cutover.

---

## J. Final Deployment Verdict

- **Can this project be deployed right now?** **No.**
- **What is most likely to fail during deployment?**
  1. **CORS Blocking (`DEP-009`):** `server.js` hardcodes `jssabhiyan.com` instead of `janarogyapariyojana.com`, risking immediate `403 CORS` failures if `CORS_ALLOWED_ORIGINS` misses any domain.
  2. **SPA 404s on `superadmin` (`DEP-017`):** Missing `vercel.json` / SPA rewrite causes 404 on page refresh.
  3. **Ephemeral `uploads/` Loss (`DEP-018`):** Deploying `backend` on a container without persistent disk wipes uploaded files.
- **What could fail after deployment?**
  - Public PII/exam dump & attempt deletion (`createPaper.js`), payment/MOU bypasses (`applications.js`, `payments.js`, `mou.js`), fail-open webhooks, card deletion by applicants (`card.js`), Stored XSS via blogs (`blogs.js`), `ReExam.jsx` `ReferenceError`, and slow `10.5 MB` admin bundle loads.
- **Which issues must be fixed first?** `DEP-001` through `DEP-020` (all Critical/High security blockers + CORS + `superadmin/vercel.json` + `ReExam.jsx` + frontend `.env` cleanup).
- **Which issues can safely be postponed?** `DEP-021` through `DEP-032` (bundle splitting, image compression, ESLint cleanup, `HttpOnly` cookie migration, Aadhaar field encryption).
- **What remains unverified?** `npm audit` CVEs (offline sandbox), live MongoDB Atlas firewall/backups, live Razorpay Dashboard webhook secrets, and target hosting infrastructure specs.
- **Estimated work remaining before production deployment:** **2–3 engineering days** to resolve and regression-test all mandatory blockers (`DEP-001`–`DEP-020`).
