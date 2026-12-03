# API, Schema, Duplicate Code & Branding Mismatches

---

## 1. Frontend-to-Backend API Mismatches

| # | Frontend Location | Backend Location | Mismatch / Failure Mode |
|---|---|---|---|
| 1 | `admin/src/pages/ApplicationForm/ApplicationEdit.jsx:133` (`data.append("image", file)`) -> `feedAPI.uploadImage` | `backend/routes/upload.js:216` (`upload.single("file")`) | Field name mismatch (`"image"` vs `"file"`). Every photo/signature edit fails with Multer `Unexpected field`. |
| 2 | `superadmin/src/components/ui/AdminForm.jsx:12,264` (`Radius (KM)`, default `500`) | `backend/utils/geo.js:9-21` (`R = 6371e3`), `backend/routes/auth.js:306` (`distance <= loc.radius`) | Unit mismatch: UI labels KM, backend computes meters. Entering `5` restricts admin login to 5 meters. |
| 3 | `superadmin/src/components/ui/AdminForm.jsx:115,127` (editable `email`, `phone`) | `backend/routes/auth.js:1698` (`{ restrictionType, allowedIPs, allowedLocations, password }`) | Backend silently ignores `email` and `phone` updates on `PUT /api/auth/superadmin/admins/:id`. |
| 4 | `admin/src/pages/AdminDashboard.jsx:74,85,107,169` (`Math.floor(... / 10)`) | `backend/routes/dashboard.js:36-87` (raw `countDocuments`) | Frontend divides real counts by 10, under-reporting all application metrics 10x. |
| 5 | `admin/src/pages/AdminDashboard.jsx:54-60`; `SalaryManagement.jsx:57`; `landing/src/pages/JobDetail.jsx:4321` | `admin/src/utils/api.js:180`, `landing/src/utils/api.js:70` | `apiRequest` catches errors and returns `{ success: false, error }` without throwing; callers expect `try/catch` or read `.message` (`undefined`). |
| 6 | `admin/src/pages/MyExam/MOUForm.jsx:1752,2204`; `WhatsAppChannelFloatingIcon.jsx:11` | `backend/server.js:273+` (`/api/*`) | Fallback URLs (`https://api.janarogyapariyojana.com/health` and `https://api.janarogyapariyojana.com`) omit `/api` prefix, causing 404 when `VITE_API_URL` is unset. |
| 7 | `admin/src/pages/Admin/AdminWalletManagement.jsx:162`, `LeadManagement.jsx:191`, `AdminResignationManagement.jsx:127`, `AdminAttendance.jsx:198` | Vite `/api` proxy / `VITE_API_URL` | Direct `${import.meta.env.VITE_API_URL}/...` with no fallback resolves to `undefined/...` if `VITE_API_URL` is unset. |
| 8 | `superadmin/src/services/api.js:3`; `admin/src/pages/EmployeeDashboard/Meetings/MeetingRoom.jsx:1035` | `backend/.env` (`PORT=3005`) | Fallback URL defaults to `http://localhost:5000/api` instead of `3005`. |
| 9 | `landing/src/pages/Enquirypage.jsx:200`; `admin/src/pages/Landing/Contactspage.jsx:19`; `admin/src/pages/Landing/Verificationpage.jsx:9` | `backend/routes/enquiries.js`, `employees.js` | Frontend forms are fake local stubs (`setTimeout` / hardcoded `"Rajesh Kumar"`) that never call backend APIs. |
| 10 | `landing/src/pages/JobDetail.jsx:4191-4350` (payment retry) | `backend/routes/applications.js:135-145` | Retry re-calls `POST /applications/apply` which rejects `pending` existing applications with `400 Duplicate Application`. |
| 11 | `admin/src/pages/ApplicationForm/ApplicationView.jsx:1664`; `landing/src/components/ApplicationSlip.jsx:236` | `admin/src/App.jsx`, `landing/src/App.jsx` | Footer prints link to non-existent `/fill_application_print?oid=...`. |
| 12 | `backend/routes/wallet.js:446 vs 477` (`admin-recharge`) | `admin/src/pages/Admin/AdminWalletManagement.jsx` | Backend looks up by `_id` or `userId`, then updates `findByIdAndUpdate(employeeId)` using raw param, silently skipping balance credit if `userId` was passed. |

---

## 2. Schema, Enum & Route Ordering Mismatches

- **`mouStatus` enum mismatch:** `backend/models/Application.js:199-203` (`["pending", "paid", "failed"]`) vs `backend/models/Attempt.js:30-34` (`["Pending", "Done", "Missed", "ConvertedEmployee"]`).
- **`Claim.approvalHistory.status` enum:** `backend/models/Claim.js:92` mixes `"Approved", "Rejected"` and `"approved", "rejected"`.
- **Route ordering bug (`createPaper.js`):** 12+ sensitive/destructive endpoints (`L641-1430`) are declared *before* `router.use(authenticate)` (`L1466`).
- **React Router duplicate route (`admin/src/App.jsx`):** `/meeting/:roomId` (`L1108` `staff` vs `L1148` `employee`) and `/employee/hire-team` (`L1129` vs `L1143`) block `employee` users on the first match.
- **Role checks excluding `superadmin`:** `payments.js:754,866`, `testResult.js:16,92`, `announcements.js:15`, `upload.js:162`, and `auth.js:1387-1609` check `role !== "admin"` instead of allowing `"superadmin"`.
- **Env var mismatches:** `cashfree.js:99,142` reads `CASHFREE_SANDBOX` while `.env.example:45` documents `CASHFREE_ENV=TEST`. `admin/.env` & `landing/.env` duplicate backend secrets (`MONGODB_URI`, `JWT_SECRET`, etc.).

---

## 3. Duplicate & Diverged Code Between Apps

- **`landing/src/pages/` vs `admin/src/pages/Landing/`:** Every overlapping file has diverged (`JobDetail.jsx`, `Jobspage.jsx`, `Dashboard.jsx` vs `LandingDashboard.jsx`, `Contactspage.jsx`, `Verificationpage.jsx`, `Login.jsx`, `TopBarNotification.jsx`). `admin` still routes to stale stubs (`Contactspage`, `Verificationpage`).
- **Duplicate PDF generation logic:** `loadScript` + `dom-to-image` + `jsPDF` is duplicated verbatim in `AdminCertificateManagement.jsx`, `MyCertificates.jsx`, and `CustomCertificateManagement.jsx`.
- **Duplicate `Header`/`Sidebar` remnants:** `landing/src/components/Header.jsx` & `Sidebar.jsx` are unskinned third-party templates ("RushBasket", "Right Edu Tech") distinct from `admin/src/components/Header.jsx` & `Sidebar.jsx`.

---

## 4. Inconsistent Organization Branding (Requires User Confirmation)

| Field | Variants Found in Code | Locations |
|---|---|---|
| **Project / Org Name** | `Jan Arogya Pariyojana` / `जन आरोग्य परियोजना` vs `JAN AROGYA PARIYOJANA` vs `Jan Arogya Pariyoja` vs legacy `Jan Swasthya Sahayata Abhiyan` (`JSS` / `JSSA`) | `Aboutpage.jsx:113`, `smsService.js:154`, `landing/src/pages/JobDetail.jsx:650`, `Brochurepage.jsx:350,650` |
| **Parent Board** | `Healthcare Research & Development Board` (`HRDB`) vs `Jan Kalyan Health Board` vs `Social Welfare Organization "NAC India"` | `landing/src/pages/JobDetail.jsx:638,650`, `MOUForm.jsx:1912,2134`, `MyExam.jsx:211` |
| **Third-Party Template Text** | `RushBasket`, `Kevin Larry`, `Right Edu Tech` | `landing/src/components/Header.jsx:42,108`, `Sidebar.jsx:155`, `Login.jsx:46,532` |
| **Registration No.** | `088619` (consistent; `088609` not found in code) | `Aboutpage.jsx:130`, `JobDetail.jsx:5536`, `MOUForm.jsx:1912+` |
| **Domains** | `janarogyapariyojana.com` (`profile.`, `api.`) vs `jssabhiyan.com` (`frontend.`) vs `jssabhiyan.in` | `backend/server.js:123`, `backend/README.md:73` |
| **Emails** | `support@janarogyapariyojana.com`, `info@janarogyapariyojana.com`, `Support@janarogyapariyojana.Com`, truncated `info@janarogyapariyojana` / `support@janarogyapariyojana` (missing `.com`), `@jssabhiyan.com`, `warren@example.com` | `landing/src/pages/Jobspage.jsx:244`, `MyExam.jsx:223,318`, `Brochurepage.jsx:804`, `Header.jsx:109` |
| **Helpline Phones** | `+91-9801060798` vs `+919546599311` (`tel:` link dials `9546599311` while text displays `9801060798`) vs `9289397569` / `9289397566` | `landing/src/pages/JobDetail.jsx:2010 vs 2019`, `Dashboard.jsx:8224 vs 8249`, `MyExam.jsx:1290,1417` |
