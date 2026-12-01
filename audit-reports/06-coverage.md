# Audit Coverage, Commands & Verification Scope

---

## 1. Environment & Git Baseline
- **Workspace:** `/Users/rohitraj/Documents/JSSA-CODE 2`
- **Branch:** `main` (`7067dff` — `Merge pull request #4 from Sunny-Softfyr/nitesh`)
- **Pre-existing modified files (untouched by audit):** `ApplicationView.jsx`, `admin/src/pages/Landing/JobDetail.jsx`, `landing/src/components/ApplicationSlip.jsx`, `landing/src/pages/JobDetail.jsx`.
- **Files created by audit:** Only `audit-reports/01-summary.md` through `06-coverage.md`.

---

## 2. Module Coverage Table

| Area | Status | Notes |
|---|---|---|
| `backend/server.js`, `config/database.js`, `scheduler.js` | **Reviewed** | Full inspection |
| `backend/middleware/` (`auth.js`, `rateLimit.js`, `upload.js`) | **Reviewed** | Full inspection |
| `backend/routes/auth.js`, `applications.js`, `payments.js`, `donations.js`, `refunds.js`, `students.js`, `dashboard.js`, `mou.js`, `wallet.js`, `card.js`, `feeStructure.js`, `blogs.js`, `doctorRoutes.js`, `questionBank.js`, `resignations.js`, `testResult.js`, `announcements.js`, `upload.js`, `settings.js`, `administrativeStaff.js`, `pharmacies.js`, `pharmacyProducts.js`, `meetingRoutes.js`, `calculator.js` | **Reviewed** | Full or targeted security/logic inspection |
| `backend/routes/employees.js`, `createPaper.js`, `goalConfig.js`, `location.js`, `leads.js`, `feeds.js`, `gallery.js`, `reviews.js`, `scroller.js` | **Partly Reviewed** | Route mounts & critical endpoints inspected; full 1,000–3,700 line bodies not read line-by-line |
| `backend/controllers/` (`donationController.js`, `payoutController.js`, `withdrawalController.js`, `cardController.js`, `claimController.js`, `pharmacyBillController.js`, `customCertificateController.js`) | **Reviewed** | Full or targeted inspection |
| `backend/controllers/` (`certificateController.js`, `qaController.js`, `meetingController.js`, `trainingController.js`, `supportController.js`, `policyController.js`, `systemConfigController.js`, `landingConfigController.js`) | **Partly Reviewed** | Key methods inspected; remaining helper lines not read in full |
| `backend/models/` (key models: `User`, `Application`, `Employee`, `Card`, `Claim`, `Attempt`, `Transaction`, `Donation`, `DonationPayment`, `AssignedCertificate`, `CustomCertificate`, `Pharmacy`) | **Reviewed** | Remaining content/minor models (`Blog`, `Notice`, `Gallery`, `Review`, `Feed`, etc.) not read line-by-line |
| `backend/utils/` (all 12 JS utilities) | **Reviewed** | Full inspection |
| `backend/` & `backend/scratch/` ad-hoc scripts | **Partly Reviewed** | Listed all files; inspected representative scripts (`reset_zones.js`, `add_test_funds.js`) |
| `superadmin/src/` | **Reviewed** | 100% of files inspected |
| `landing/src/` | **Reviewed** | `App.jsx`, `utils/api.js`, `components/*`, and core pages (`Dashboard`, `JobDetail`, `Jobspage`, `PaymentSuccess`, `Verificationpage`, `Enquirypage`, `Contactspage`, `Aboutpage`, `Brochurepage`, `Login`) |
| `admin/src/` | **Partly Reviewed** | Core `App.jsx`, `auth/*`, `utils/api.js`, `components/*`, `AdminDashboard`, `ApplicationForm/*`, `MyExam/*`, `Applicant/*`, `Admin/*` finance/certificate/wallet/salary/card/employee pages, `EmployeeDashboard/*` salary/card/cert/withdrawal pages, `CardHolder/Doctor/Pharmacy` dashboards reviewed; ~45 secondary CRUD pages not inspected line-by-line |
| `.env` & `.env.example` files | **Reviewed** | Variable names only (no secret values printed or read) |

---

## 3. Commands Executed (Read-Only / Build / Syntax)

| Command | Outcome | Notes / Folders Affected |
|---|---|---|
| `git status --short`, `git branch`, `git log -1` | Passed | Verified baseline state |
| `npm --prefix superadmin run build` | Passed (`✓ built in 506ms`) | Rebuilt `superadmin/dist/` (gitignored) |
| `npm --prefix admin run build` (prior turn) | Passed (`✓ built in 21.35s`) | Rebuilt `admin/dist/` (gitignored) |
| `npm --prefix landing run build` (prior turn) | Passed (`✓ built in 4.71s`) | Rebuilt `landing/dist/` (gitignored) |
| `node --check` on `backend/server.js`, `scheduler.js`, `routes/*.js`, `controllers/*.js`, `middleware/*.js`, `utils/*.js` | Passed (`BACKEND_SYNTAX_CHECK_DONE`) | Zero syntax errors; no files modified |
| Automated static cross-check of `admin/src/utils/api.js` against `backend/routes/` | Passed (0 missing prefixes in `api.js`; mismatches found in direct `fetch`/`axios` calls) | Read-only static check |

---

## 4. What Could Not Be Tested (Static Audit Only)

- **Real Database (`jan_arogya_db`) & Migrations:** Not connected per strict safety rules. Index creation (`E11000` on `Card.cardId`), existing-data compatibility, and Mongoose query performance on production data volumes remain **UNVERIFIED** at runtime.
- **External Services:** Razorpay, RazorpayX, Cashfree, Nimbus SMS, WhatsApp API, SMTP, Cloudinary, and VideoSDK were **not called**. Live credentials, webhook delivery, and DLT template matching remain **NOT VERIFIED**.
- **Live Server / Linux / PM2 / Nginx:** Production Linux server environment, `/dev/shm` sizing, installed Devanagari fonts (`Noto Sans Devanagari`) for Puppeteer, Nginx `try_files` SPA routing, and PM2 cluster mode behavior remain **NOT VERIFIED**.
- **Live Browser E2E Flows:** Full multi-step browser click-throughs across all 9 roles with real API responses were **not executed** in this audit pass (earlier local mocked Puppeteer checks covered only mobile responsive drawer + test donation PDF rendering).
