import express from "express";
import mongoose from "mongoose";
import { body, validationResult } from "express-validator";
import Gallery from "../models/Gallery.js";
import { authenticate } from "../middleware/auth.js";
import { verifyToken, extractToken } from "../utils/jwt.js";
import { upload } from "../middleware/upload.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// Simple in-memory per-IP rate limiter for public gallery appreciation (30 req/min/IP)
const appreciateRateMap = new Map();
const APPRECIATE_WINDOW_MS = 60 * 1000;
const APPRECIATE_MAX_PER_WINDOW = 30;

function appreciateRateLimiter(req, res, next) {
  const ip =
    req.headers["x-forwarded-for"]?.toString().split(",")[0].trim() ||
    req.ip ||
    req.socket?.remoteAddress ||
    "unknown";
  const now = Date.now();
  const entry = appreciateRateMap.get(ip);

  if (!entry || now - entry.windowStart >= APPRECIATE_WINDOW_MS) {
    appreciateRateMap.set(ip, { windowStart: now, count: 1 });
    return next();
  }

  if (entry.count >= APPRECIATE_MAX_PER_WINDOW) {
    const retryAfterSec = Math.ceil((APPRECIATE_WINDOW_MS - (now - entry.windowStart)) / 1000);
    res.setHeader("Retry-After", String(Math.max(1, retryAfterSec)));
    return res.status(429).json({
      success: false,
      error: "Too many appreciation requests. Please wait a moment before trying again.",
    });
  }

  entry.count += 1;
  return next();
}

// Periodically prune stale rate-limit entries
setInterval(() => {
  const now = Date.now();
  for (const [ip, entry] of appreciateRateMap.entries()) {
    if (now - entry.windowStart >= APPRECIATE_WINDOW_MS) {
      appreciateRateMap.delete(ip);
    }
  }
}, APPRECIATE_WINDOW_MS).unref?.();

// Ensure uploads directory exists
const galleryUploadsDir = path.join(__dirname, "../uploads/gallery");
if (!fs.existsSync(galleryUploadsDir)) {
  fs.mkdirSync(galleryUploadsDir, { recursive: true });
  console.log("✅ Created gallery uploads directory:", galleryUploadsDir);
}

function shouldIncludePromoInCount() {
  return String(process.env.GALLERY_INCLUDE_PROMO_IN_COUNT ?? "true").toLowerCase() !== "false";
}

function computeDisplayCount(doc) {
  const real = Number(doc?.appreciationCount) || 0;
  const promo = Number(doc?.promotionalPoints) || 0;
  return shouldIncludePromoInCount() ? real + promo : real;
}

function serializeGalleryImage(doc, includeAdminFields) {
  const obj = doc && typeof doc.toObject === "function" ? doc.toObject() : { ...doc };
  obj.appreciationCount = Number(obj.appreciationCount) || 0;
  obj.displayCount = computeDisplayCount(obj);
  if (!includeAdminFields) {
    delete obj.promotionalPoints;
  } else {
    obj.promotionalPoints = Number(obj.promotionalPoints) || 0;
  }
  return obj;
}

function isAdminRequest(req) {
  try {
    const token = extractToken(req.headers.authorization);
    if (!token) return false;
    const decoded = verifyToken(token);
    return Boolean(decoded && ["admin", "superadmin", "staff"].includes(decoded.role));
  } catch {
    return false;
  }
}

/**
 * GET /api/gallery
 * Get all gallery images (public endpoint for landing page)
 */
router.get("/", async (req, res) => {
  try {
    const { active } = req.query;
    const includePromo = isAdminRequest(req);

    const query = { isDeleted: { $ne: true } };
    if (active === "true") {
      query.isActive = true;
    }

    const rawImages = await Gallery.find(query)
      .populate("uploadedBy", "email name")
      .sort({ order: 1, createdAt: -1 });

    const images = rawImages.map((img) => serializeGalleryImage(img, includePromo));

    res.setHeader("Cache-Control", "no-store");
    res.json({
      success: true,
      data: { images },
    });
  } catch (error) {
    console.error("Get gallery error:", error);
    res.status(500).json({
      error: "Failed to fetch gallery images",
      message: error.message,
    });
  }
});

/**
 * POST /api/gallery/:id/appreciate
 * Public atomic appreciation increment (+1 per request, rate-limited)
 */
router.post("/:id/appreciate", appreciateRateLimiter, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        error: "Invalid gallery image ID",
      });
    }

    const updated = await Gallery.findOneAndUpdate(
      {
        _id: req.params.id,
        isActive: true,
        isDeleted: { $ne: true },
      },
      { $inc: { appreciationCount: 1 } },
      { new: true, select: "_id appreciationCount promotionalPoints" }
    );

    if (!updated) {
      return res.status(404).json({
        success: false,
        error: "Active gallery image not found",
      });
    }

    return res.json({
      success: true,
      data: {
        id: updated._id,
        displayCount: computeDisplayCount(updated),
      },
    });
  } catch (error) {
    console.error("Appreciate gallery image error:", error);
    return res.status(500).json({
      success: false,
      error: "Failed to record appreciation",
    });
  }
});

/**
 * GET /api/gallery/:id
 * Get single gallery image (public endpoint)
 */
router.get("/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        error: "Invalid gallery image ID",
      });
    }

    const includePromo = isAdminRequest(req);

    const rawImage = await Gallery.findOne({
      _id: req.params.id,
      isDeleted: { $ne: true },
    }).populate("uploadedBy", "email name");

    if (!rawImage) {
      return res.status(404).json({
        error: "Image not found",
      });
    }

    const image = serializeGalleryImage(rawImage, includePromo);

    res.setHeader("Cache-Control", "no-store");
    res.json({
      success: true,
      data: { image },
    });
  } catch (error) {
    console.error("Get gallery image error:", error);
    res.status(500).json({
      error: "Failed to fetch gallery image",
      message: error.message,
    });
  }
});

// All other routes require authentication
router.use(authenticate);

/**
 * POST /api/gallery
 * Upload new gallery image (admin only)
 */
router.post(
  "/",
  upload.single("image"),
  [
    body("title").optional().isString(),
    body("description").optional().isString(),
    body("order").optional().isInt(),
  ],
  async (req, res) => {
    try {
      // Only admin can upload images
      if (!["admin", "superadmin", "staff"].includes(req.user.role)) {
        return res.status(403).json({
          error: "Access denied",
          message: "Only admins can upload gallery images",
        });
      }

      if (!req.file) {
        return res.status(400).json({
          error: "Image is required",
        });
      }

      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          error: "Validation failed",
          errors: errors.array(),
        });
      }

      // Generate unique filename
      const timestamp = Date.now();
      const randomStr = Math.random().toString(36).substring(2, 15);
      const originalName = req.file.originalname || "image";
      const ext = path.extname(originalName) || ".jpg";
      const filename = `${timestamp}_${randomStr}${ext}`;
      const filepath = path.join(galleryUploadsDir, filename);

      // Save file to local storage
      fs.writeFileSync(filepath, req.file.buffer);

      // Get base URL from request or environment
      const protocol = req.protocol || "http";
      const host = req.get("host") || process.env.BACKEND_URL || `localhost:${process.env.PORT || 3006}`;
      const baseUrl = `${protocol}://${host}`;

      // Return full local file URL
      const fileUrl = `${baseUrl}/api/files/gallery/${filename}`;

      const gallery = new Gallery({
        title: req.body.title || "",
        description: req.body.description || "",
        imageUrl: fileUrl,
        cloudinaryPublicId: "", // Keep for backward compatibility but empty
        imageName: req.file.originalname,
        uploadedBy: req.user.id,
        order: parseInt(req.body.order) || 0,
        isActive: req.body.isActive !== "false",
      });

      await gallery.save();
      await gallery.populate("uploadedBy", "email name");

      res.status(201).json({
        success: true,
        message: "Image uploaded successfully",
        data: { image: gallery },
      });
    } catch (error) {
      console.error("Upload gallery image error:", error);
      res.status(500).json({
        error: "Failed to upload image",
        message: error.message,
      });
    }
  }
);

/**
 * PUT /api/gallery/:id
 * Update gallery image (admin only)
 */
router.put(
  "/:id",
  [
    body("title").optional().isString(),
    body("description").optional().isString(),
    body("order").optional().isInt(),
    body("isActive").optional().isBoolean(),
  ],
  async (req, res) => {
    try {
      // Only admin can update images
      if (!["admin", "superadmin", "staff"].includes(req.user.role)) {
        return res.status(403).json({
          error: "Access denied",
          message: "Only admins can update gallery images",
        });
      }

      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          error: "Validation failed",
          errors: errors.array(),
        });
      }

      const image = await Gallery.findById(req.params.id);
      if (!image) {
        return res.status(404).json({
          error: "Image not found",
        });
      }

      if (req.body.title !== undefined) image.title = req.body.title;
      if (req.body.description !== undefined)
        image.description = req.body.description;
      if (req.body.order !== undefined) image.order = parseInt(req.body.order);
      if (req.body.isActive !== undefined)
        image.isActive = req.body.isActive === "true" || req.body.isActive === true;

      await image.save();
      await image.populate("uploadedBy", "email name");

      res.json({
        success: true,
        message: "Image updated successfully",
        data: { image },
      });
    } catch (error) {
      console.error("Update gallery image error:", error);
      res.status(500).json({
        error: "Failed to update image",
        message: error.message,
      });
    }
  }
);

/**
 * DELETE /api/gallery/:id
 * Delete gallery image (admin only)
 */
router.delete("/:id", async (req, res) => {
  try {
    // Only admin can delete images
    if (!["admin", "superadmin", "staff"].includes(req.user.role)) {
      return res.status(403).json({
        error: "Access denied",
        message: "Only admins can delete gallery images",
      });
    }

    const image = await Gallery.findById(req.params.id);
    if (!image) {
      return res.status(404).json({
        error: "Image not found",
      });
    }

    // Delete file from local storage
    try {
      // Extract filename from imageUrl
      if (image.imageUrl && image.imageUrl.includes('/api/files/gallery/')) {
        const filename = image.imageUrl.split('/api/files/gallery/')[1];
        if (filename) {
          const filepath = path.join(galleryUploadsDir, filename);
          if (fs.existsSync(filepath)) {
            fs.unlinkSync(filepath);
            console.log("✅ Deleted gallery image file:", filename);
          }
        }
      }
    } catch (fileError) {
      console.error("Error deleting gallery image file:", fileError);
      // Continue with database deletion even if file deletion fails
    }

    await Gallery.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: "Image deleted successfully",
    });
  } catch (error) {
    console.error("Delete gallery image error:", error);
    res.status(500).json({
      error: "Failed to delete image",
      message: error.message,
    });
  }
});

export default router;
