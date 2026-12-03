import express from "express";
import {
  getLandingConfig,
  updateLandingConfig,
  getWhatsappChannel,
  getCareersYoutubeUrl,
  updateCareersYoutubeUrl,
} from "../controllers/landingConfigController.js";
import { authenticate, authorize } from "../middleware/auth.js";

const router = express.Router();

router.get("/whatsapp-channel", getWhatsappChannel);
router
  .route("/careers-youtube")
  .get(getCareersYoutubeUrl)
  .put(authenticate, authorize("admin", "superadmin"), updateCareersYoutubeUrl);

router.route("/").get(getLandingConfig).put(authenticate, authorize("admin", "superadmin"), updateLandingConfig);

export default router;
