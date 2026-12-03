import express from "express";
import { authenticate, authorize } from "../middleware/auth.js";
import {
  getDonorDashboard,
  getDonorDonations,
  getDonorCertificates,
  downloadDonorCertificate,
  getDonorProfile,
  updateDonorProfile,
} from "../controllers/donorController.js";

const router = express.Router();

// All donor routes require verified authentication and strict "donor" role
const donorGuard = [authenticate, authorize("donor")];

router.get("/dashboard", ...donorGuard, getDonorDashboard);
router.get("/donations", ...donorGuard, getDonorDonations);
router.get("/certificates", ...donorGuard, getDonorCertificates);
router.get("/certificates/:donationId/download", ...donorGuard, downloadDonorCertificate);
router.get("/profile", ...donorGuard, getDonorProfile);
router.put("/profile", ...donorGuard, updateDonorProfile);

export default router;
