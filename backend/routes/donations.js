import express from "express";
import multer from "multer";
import { authenticate, authorize } from "../middleware/auth.js";
import { createRateLimiter } from "../middleware/rateLimit.js";
import {
  getPublicPurposes,
  getRecentPublicDonations,
  createDonationOrder,
  verifyDonationPayment,
  reportDonationFailure,
  getPublicDonationStatus,
  handleDonationWebhook,
  getAdminDonationOverview,
  getAdminDonationAnalytics,
  uploadPurposeImage,
  getAdminPurposes,
  createAdminPurpose,
  updateAdminPurpose,
  toggleAdminPurposeStatus,
  archiveOrDeleteAdminPurpose,
  getAdminDonationsList,
  getAdminDonationTransactions,
  getAdminTransactionDetail,
  reconcileAdminDonation,
  recordDonationException,
  getAdminRazorpayStatus,
  getAdminAuditLogs,
  getMyDonations,
  downloadDonationCertificate,
  downloadApplicationCertificate,
  saveMyApplicationPan,
  downloadPublicGuestDonationCertificate,
  downloadAdminIndividualCertificate,
  verifyPublicCertificate,
} from "../controllers/donationController.js";

const router = express.Router();

// Dedicated multer upload for donation purpose campaign images (5MB strict limit)
const purposeImageUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB max
  },
  fileFilter: (req, file, cb) => {
    const allowed = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only JPEG, PNG, WEBP, and GIF images are allowed"));
    }
  },
});

// Rate limiters for public endpoints
const publicReadLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 60,
  keyPrefix: "don_read",
});

const publicOrderLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  max: 20,
  keyPrefix: "don_order",
  message: "Too many donation attempts. Please wait a few minutes before trying again.",
});

const publicVerifyLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  max: 40,
  keyPrefix: "don_verify",
});

/* ============================================================================
 * PUBLIC ROUTES (No login required)
 * ==========================================================================*/
router.get("/purposes", publicReadLimiter, getPublicPurposes);
router.get("/recent", publicReadLimiter, getRecentPublicDonations);
router.post("/create-order", publicOrderLimiter, createDonationOrder);
router.post("/verify-payment", publicVerifyLimiter, verifyDonationPayment);
router.post("/report-failure", publicVerifyLimiter, reportDonationFailure);
router.get("/status/:donationId", publicReadLimiter, getPublicDonationStatus);
router.get("/public/:id/certificate", publicReadLimiter, downloadPublicGuestDonationCertificate);
router.get("/verify-certificate/:certificateNumber", publicReadLimiter, verifyPublicCertificate);

// Razorpay server-to-server webhook
router.post("/webhook/razorpay", handleDonationWebhook);

/* ============================================================================
 * APPLICANT PORTAL ROUTES (Authenticated applicants only)
 * ==========================================================================*/
const applicantGuard = [authenticate, authorize("applicant")];
router.get("/my-donations", ...applicantGuard, getMyDonations);
router.get("/my-donations/:id/certificate", ...applicantGuard, downloadDonationCertificate);
router.get("/my-applications/:id/certificate", ...applicantGuard, downloadApplicationCertificate);
router.post("/my-applications/:id/pan", ...applicantGuard, saveMyApplicationPan);

/* ============================================================================
 * ADMIN ROUTES (Protected via existing JWT authentication & RBAC)
 * ==========================================================================*/
const adminGuard = [authenticate, authorize("admin", "superadmin", "staff")];

router.get("/admin/overview", ...adminGuard, getAdminDonationOverview);
router.get("/admin/certificate/:sourceType/:id/download", ...adminGuard, downloadAdminIndividualCertificate);
router.get("/admin/analytics", ...adminGuard, getAdminDonationAnalytics);
router.get("/admin/razorpay-status", ...adminGuard, getAdminRazorpayStatus);
router.get("/admin/audit-logs", ...adminGuard, getAdminAuditLogs);

router.post(
  "/admin/purposes/upload-image",
  ...adminGuard,
  (req, res, next) => {
    purposeImageUpload.single("image")(req, res, (err) => {
      if (err) {
        return res.status(400).json({ success: false, error: err.message || "Invalid upload" });
      }
      next();
    });
  },
  uploadPurposeImage
);

router.get("/admin/purposes", ...adminGuard, getAdminPurposes);
router.post("/admin/purposes", ...adminGuard, createAdminPurpose);
router.put("/admin/purposes/:id", ...adminGuard, updateAdminPurpose);
router.patch("/admin/purposes/:id/status", ...adminGuard, toggleAdminPurposeStatus);
router.delete("/admin/purposes/:id", ...adminGuard, archiveOrDeleteAdminPurpose);

router.get("/admin/list", ...adminGuard, getAdminDonationsList);
router.get("/admin/transactions", ...adminGuard, getAdminDonationTransactions);
router.get("/admin/transactions/:id", ...adminGuard, getAdminTransactionDetail);
router.post("/admin/donations/:id/reconcile", ...adminGuard, reconcileAdminDonation);
router.post("/admin/donations/:id/exception", ...adminGuard, recordDonationException);

export default router;

