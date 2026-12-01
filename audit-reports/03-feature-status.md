# Feature & Role Status Matrix

Status definitions:
- **WORKING**: Verified end-to-end or via build/mocked tests (method noted).
- **BROKEN**: Confirmed defect prevents the feature from working reliably.
- **PARTIAL**: Core path exists but has major gaps, stubs, or security/reliability flaws.
- **UI ONLY**: UI renders with dummy/stubbed data and no real backend integration.
- **BACKEND ONLY**: API exists without active frontend UI.
- **NOT IMPLEMENTED**: Missing or explicitly disabled (`{false && ...}` / `503`).
- **UNVERIFIED**: Code exists but was not executed against a live DB/browser/3rd-party sandbox.

---

## 1. End-to-End Feature Matrix

| Feature / Flow | Primary Roles | Status | Evidence & Notes |
| :--- | :--- | :---: | :--- |
| **Passwordless OTP Login** | Applicant, Employee | **PARTIAL** | Hardened OTP login (`auth.js:422-893`, `otpSecurity.js`) works with `OTP_TEST_MODE`; live Nimbus SMS uses plain HTTP and misreports HTTP 200 gateway errors (`smsService.js:34,69`). |
| **Admin / Staff / Other Password Login** | Admin, Staff, Cardholder, Doctor, Pharmacy | **PARTIAL** | Works with `Session` + IP/Geo checks for Admin, **but** `trust proxy: true` lets `X-Forwarded-For` spoof IP allowlists (`server.js:76`), and `/login` leaks role before bcrypt (`auth.js:237`). |
| **SuperAdmin Console & Login** | SuperAdmin | **PARTIAL** | Build passes; `AdminForm` submit button outside `<form>` bypasses `required` (`AdminForm.jsx:285`), geofence KM vs meters mismatch (`AdminForm.jsx:264`), email/phone edits ignored (`auth.js:1698`), missing `vercel.json`. |
| **Forgot / Reset Password** | Admin, Staff, etc. | **BROKEN** | `/forgot-password` generates OTP without sending email (`auth.js:1011`), lacks lockout, and `/reset-password` does not revoke active `Session`s. |
| **Public Job Browsing & Apply** | Visitor, Applicant | **BROKEN** | `Landing` `JobDetail.jsx` payment retry hits `400 Duplicate Application` deadlock (`applications.js:135`); `/apply` issues unauthenticated JWT for existing users (`applications.js:183`). |
| **Application Photo/Signature Edit** | Applicant, Admin | **BROKEN** | `ApplicationEdit.jsx:133` sends field `"image"` to `/upload/feed-image` which expects `"file"` (`upload.js:216`). |
| **Application Payment & Redirect** | Applicant | **BROKEN** | `PaymentSuccess.jsx:352` shows success without verifying `paymentStatus === "paid"`, omits photos in PDF (`useCORS: false`), and `/payments/verify` lacks order-ID binding (`payments.js:482`). |
| **Application Slip Preview & PDF** | Applicant | **PARTIAL** | Hindi disclaimer added in current working tree; `ApplicationSlip.jsx` hardcodes `"Complete"` status, year `2024`, and broken `/fill_application_print` URL. |
| **Applicant Dashboard** | Applicant | **UNVERIFIED** | Layout/responsive mobile drawer fixed and verified via mocked Puppeteer test; live DB data loading unverified. |
| **Exams, Attempts & Results** | Applicant, Admin | **BROKEN** | Unauthenticated `createPaper.js:641-1430` exposes attempts & destructive `DELETE` routes; `questionBank.js` exposes `correctAnswer`; Exam certificate PDF (`MyExam.jsx`) uses CDN `html2pdf.js`. |
| **MOU Submission & Payment** | Applicant -> Employee | **BROKEN** | `mou.js:87` trusts client `amount`; `/verify` lacks `mouOrderId` & ownership binding; `emailService.js:52` fails with `ENOENT` on MOU emails. |
| **Employee Onboarding & Status** | Employee, Staff, Admin | **PARTIAL** | Onboarding works in UI, **but** `complete-onboarding` allows mass assignment of `walletBalance`/`salaryWallet`/`role`/`cardCommission` (`employees.js:1680`, `administrativeStaff.js:136`). |
| **Attendance & Location Tracking** | Employee, Staff, Admin | **UNVERIFIED** | Routes exist (`employees.js`, `zonalTracking.js`); `AdminAttendance.jsx:198` breaks if `VITE_API_URL` is unset. |
| **Wallet Recharge / Deduct / Cards** | Employee, Admin | **BROKEN** | Negative `amount` credits wallet in `/admin-deduct` (`wallet.js:528`); non-atomic card deduction (`cardController.js:37`); `admin/*` card CRUD lacks `authorize()`. |
| **Salary Withdrawals & RazorpayX Payouts** | Employee, Staff, Admin | **BROKEN** | Non-atomic balance deduction before bank check (`withdrawalController.js:49-61`), client-controlled `maxAvailable`, webhook signature bypass & infinite refund replay (`payoutController.js:309-348`), credential leak to logs (`razorpayX.js:12`). |
| **Health Cards & Medical Claims** | Cardholder, Employee, Admin | **BROKEN** | `submitClaim` lacks card ownership check (`claimController.js:92`), `payClaim` is mocked (`L846`), `Card.cardId` lacks `sparse: true` (`Card.js:54`), `initClaimEscalationCron` has String vs ObjectId bug (`scheduler.js:109`). |
| **Doctor & Pharmacy Modules** | Doctor, Pharmacy, Cardholder | **BROKEN** | Public doctor PII endpoints (`doctorRoutes.js:411`); cross-pharmacy stock tampering & negative qty (`pharmacyBillController.js:21-65`). |
| **Donations & Refunds** | Visitor, Applicant, Admin | **PARTIAL** | Core Razorpay donation flow is hardened (HMAC + server amount + audit logs); `refunds.js:82` has duplicate JS key breaking transaction refund checks; `GET /status/:id` reconciles unauthenticated. |
| **Donation Certificate (Live)** | Applicant | **NOT IMPLEMENTED** | Intentionally returns `503` pending official seal & approval (`donationController.js:2442`). |
| **Donation Certificate (Test Preview)** | Applicant (Dev only) | **WORKING** | Verified via mocked controller + Puppeteer PDF tests (`NODE_ENV=development && CERTIFICATE_TEST_PREVIEW=true`); Linux deployment needs Devanagari font install + `--disable-dev-shm-usage`. |
| **Employee & Custom Certificates** | Employee, Admin | **PARTIAL** | Works via frontend `dom-to-image` + `jsPDF` (`CertificateViewer.jsx`); `customCertificateController.js:42` saves `createdBy: null`; `RMCertificateAssignment` is preview-only. |
| **Meetings & VideoSDK** | Staff, Employee, Admin | **PARTIAL** | Duplicate `/meeting/:roomId` route blocks employees (`admin/src/App.jsx:1108`); `meetingRoutes.js` has unrestricted upload + relative path; `emailService.js` fails on invite emails. |
| **Landing Contact / Enquiry / Verification** | Visitor | **PARTIAL / UI ONLY** | `landing/` Contact & Verification call real APIs, **but** `landing/` `Enquirypage.jsx:200` and `admin/src/pages/Landing/Contactspage.jsx` + `Verificationpage.jsx` are fake `setTimeout` / hardcoded stubs. `WhatsAppChannelFloatingIcon` & `Verificationpage` crash on async load (Rules of Hooks). |
| **Admin Dashboard KPIs** | Admin | **BROKEN** | Divides real application counts by `10` (`AdminDashboard.jsx:74,85,107,169`) and swallows API errors (`L54-60`). |
| **Membership Plan Page** | Visitor | **NOT IMPLEMENTED** | Temporarily disabled (`Navigate to="/"` in `landing/src/App.jsx:124` and `admin/src/App.jsx:215`). |
| **TopBar Notifications & Mail (Landing)** | Visitor | **BROKEN** | Renders unskinned "RushBasket / Kevin Larry / Right Edu Tech" template chrome with dead links (`landing/src/components/Header.jsx`, `Sidebar.jsx`). |
