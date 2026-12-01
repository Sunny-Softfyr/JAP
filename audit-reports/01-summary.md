# JAP Full Project Deep Audit — Executive Summary

- **Project Root:** `/Users/rohitraj/Documents/JSSA-CODE 2`
- **Git Branch:** `main`
- **Latest Commit:** `7067dff` (`Merge pull request #4 from Sunny-Softfyr/nitesh`)
- **Pre-existing Uncommitted Changes (before this audit):**
  - `M admin/src/pages/ApplicationForm/ApplicationView.jsx`
  - `M admin/src/pages/Landing/JobDetail.jsx`
  - `M landing/src/components/ApplicationSlip.jsx`
  - `M landing/src/pages/JobDetail.jsx`
  *(Note: No existing project files were modified during this audit; only `audit-reports/` was created.)*

---

## Simple Hinglish Summary

Is project mein **4 apps** hain: `backend/` (Express + MongoDB), `admin/` (Admin, Staff, Applicant, Employee, Cardholder, Doctor, Pharmacy portals), `landing/` (public website + job apply + donation), aur `superadmin/` (SuperAdmin console).

Abhi ke code mein **bahut serious security, financial, aur functional blockers** hain:
1. **Paisa & Payment Risk (Critical):**
   - `POST /api/payments/verify` aur `POST /api/mou/verify` order-ID binding aur ownership check nahi karte — koi bhi ₹1 ke valid Razorpay signature se kisi bhi application/MOU ko `paid` mark kar sakta hai (aur `mou/verify` se apna role `"employee"` mein upgrade kar sakta hai!).
   - Razorpay webhook (`payments.js`) aur RazorpayX payout webhook (`payoutController.js`) signature bypass ho sakta hai agar webhook secret missing ho ya header omit ho, aur payout reversal replay se `salaryWallet` baar-baar credit ho sakta hai.
   - `wallet.js` mein negative amount bhejkar `admin-deduct` se wallet credit ho sakta hai, aur `withdrawalController.js` mein race condition + bank account validate karne se pehle balance cut jaane ka bug hai.
2. **Account Takeover & Unauthenticated Access (Critical):**
   - `POST /api/applications/apply` existing user ka phone/email match hone par bina password/OTP verify kiye JWT token de deta hai (jisse `employee`, `staff`, `applicant`, `cardHolder`, `doctor`, `pharmacy` accounts hijack ho sakte hain).
   - `createPaper.js` mein ~12 endpoints `router.use(authenticate)` ke **upar** likhe hain — bina login ke koi bhi exam attempts delete kar sakta hai, bulk SMS/WhatsApp/Email trigger kar sakta hai, aur applicant PII nikaal sakta hai.
   - `card.js` (`admin/create`, `admin/edit`, `admin/delete`) aur `feeStructure.js` mein `authorize()` missing hai. `employees.js` aur `administrativeStaff.js` onboarding mein `req.body` seedha `$set` hota hai (wallet/commission/role mass assignment).
3. **Broken Core Features (Critical/High):**
   - `emailService.js` non-existent `../../frontend/src/assets/JSSAogo.png` attach karta hai — isliye saare MOU, exam aur meeting emails `ENOENT` se fail hote hain.
   - `landing` app mein `WhatsAppChannelFloatingIcon` aur `Verificationpage` mein React Rules of Hooks violation hai jo async data aane par page crash kar sakta hai.
   - `ApplicationEdit.jsx` photo/signature upload `image` field bhejta hai jabki backend `file` expect karta hai (upload hamesha fail hota hai).
   - `AdminDashboard.jsx` real application counts ko `/ 10` karke dikhata hai (10x kam numbers!).
   - `landing` aur `admin/src/pages/Landing/` ke beech pages diverge ho chuke hain — `admin` ke andar ke `/contacts` aur `/verification` fake `setTimeout` stubs hain!
   - `backend/uploads/` local disk par save hota hai — container/redeploy par files gayab ho sakti hain; aur `donationCertificatePdf.js` mein macOS-only Devanagari fonts hain jo Linux server par `□□□` boxes ban sakte hain.

---

## Launch Verdict

| Environment | Verdict | Reason |
| :--- | :---: | :--- |
| **Internal Testing (Staging / Dev)** | **NO-GO** | React hook crashes (`WhatsAppChannelFloatingIcon`, `Verificationpage`), broken emails (`ENOENT` logo path), broken `ApplicationEdit` upload, `AdminDashboard` `/10` stats bug, aur `PaymentRetry` deadlock pehle fix hone zaroori hain. |
| **Public Launch (Production)** | **NO-GO** | Unauthenticated JWT issuance (`/apply`), payment/MOU/webhook bypasses, wallet/withdrawal race conditions & negative amount bug, unauthenticated `createPaper` / `employees/trigger-heal` / `doctors` PII leaks, mass assignment, aur local disk uploads production ke liye unsafe hain. |

---

## Findings Count by Severity

| Severity | Count | Launch Blockers |
| :--- | :---: | :---: |
| **Critical** | 15 | 15 |
| **High** | 16 | 14 |
| **Medium** | 14 | 3 |
| **Low** | 7 | 0 |
| **Total** | **52** | **32** |

---

## Top 10 Launch Blockers

1. **`AUD-001` (Critical):** Unauthenticated JWT issuance for existing accounts in `POST /api/applications/apply` (`backend/routes/applications.js:115-205`).
2. **`AUD-002` (Critical):** Payment & MOU order-binding / ownership bypass (`backend/routes/payments.js:386-532`, `backend/routes/mou.js:16-304`).
3. **`AUD-003` (Critical):** Razorpay & RazorpayX webhook signature bypass + infinite payout reversal replay (`backend/utils/razorpay.js:86`, `backend/routes/payments.js:25-42`, `backend/controllers/payoutController.js:304-350`).
4. **`AUD-004` (Critical):** Unauthenticated destructive & PII-leaking exam endpoints before `router.use(authenticate)` (`backend/routes/createPaper.js:641-1430`) and public `GET /api/employees/trigger-heal` (`backend/routes/employees.js:90-148`).
5. **`AUD-005` (Critical):** Missing `authorize()` on Card Admin CRUD (`backend/routes/card.js:11-22`) and Fee Structure (`backend/routes/feeStructure.js:18-78`).
6. **`AUD-006` (Critical):** Mass assignment of wallet balances, commissions & roles in onboarding & application routes (`employees.js:1680-1697`, `administrativeStaff.js:136-184`, `applications.js:484-582`).
7. **`AUD-007` (Critical):** Withdrawal race conditions & pre-validation balance deduction (`withdrawalController.js:19-362`), plus negative amount credit bypass in `wallet.js:430,506,528`.
8. **`AUD-008` (Critical):** Broken `emailService.js` logo attachment path `../../frontend/src/assets/JSSAogo.png` (`backend/utils/emailService.js:52`) causing all MOU/exam/meeting emails to fail.
9. **`AUD-009` (Critical):** React Rules of Hooks crashes in `landing/src/components/WhatsAppChannelFloatingIcon.jsx:10-12` and `landing/src/pages/Verificationpage.jsx:19-47`.
10. **`AUD-010` (Critical):** `AdminDashboard.jsx` dividing application counts by 10 (`admin/src/pages/AdminDashboard.jsx:74,85,107,169`), broken `ApplicationEdit` upload field mismatch (`ApplicationEdit.jsx:133` vs `upload.js:216`), and non-persistent local disk uploads (`backend/uploads/`).
