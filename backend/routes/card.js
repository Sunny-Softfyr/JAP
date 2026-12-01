import express from "express";
import { cardController } from "../controllers/cardController.js";
import { authenticate, authorize } from "../middleware/auth.js";

const router = express.Router();

// All card routes require authentication
router.use(authenticate);

const STAFF_AND_EMP = ["admin", "superadmin", "staff", "employee"];
const ADMIN_AND_STAFF = ["admin", "superadmin", "staff"];

// Employee/Admin Routes
router.post("/create", authorize(STAFF_AND_EMP), cardController.createCard);
router.get("/list", authorize(STAFF_AND_EMP), cardController.getAllCards);
router.get("/filters/counts", authorize(STAFF_AND_EMP), cardController.getFilterCounts);
router.get("/export-csv", authorize(STAFF_AND_EMP), cardController.exportCardsCSV);
router.get("/details/:id", authorize([...STAFF_AND_EMP, "cardHolder"]), cardController.getCardById);
router.put("/edit/:id", authorize(STAFF_AND_EMP), cardController.updateCard);
router.post("/check-duplicate", authorize(STAFF_AND_EMP), cardController.checkDuplicate);

// Admin Manual Card Management Routes
router.post("/admin/create", authorize(ADMIN_AND_STAFF), cardController.adminCreateCard);
router.put("/admin/edit/:id", authorize(ADMIN_AND_STAFF), cardController.adminUpdateCard);
router.delete("/admin/delete/:id", authorize(ADMIN_AND_STAFF), cardController.adminDeleteCard);

// CardHolder Routes
router.get("/my-card", authorize("cardHolder"), cardController.getMyCard);

export default router;
