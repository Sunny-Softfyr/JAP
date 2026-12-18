import express from "express";
import multer from "multer";
import mongoose from "mongoose";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";
import { authenticate, authorize } from "../middleware/auth.js";
import JobPosting from "../models/JobPosting.js";
import Application from "../models/Application.js";
import QuestionBankPdf from "../models/QuestionBankPdf.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const QUESTION_BANK_PDF_DIR = path.resolve(__dirname, "../storage/question-banks");
const LEGACY_QUESTION_BANK_PDF_DIR = path.resolve(__dirname, "../uploads/question-banks");
if (!fs.existsSync(QUESTION_BANK_PDF_DIR)) {
  fs.mkdirSync(QUESTION_BANK_PDF_DIR, { recursive: true });
}

export const MAX_QUESTION_BANK_PDF_BYTES =
  Number(process.env.QUESTION_BANK_PDF_MAX_BYTES) || 20 * 1024 * 1024; // 20 MB default

const storage = multer.memoryStorage();

const pdfUpload = multer({
  storage,
  limits: {
    fileSize: MAX_QUESTION_BANK_PDF_BYTES,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || "").toLowerCase();
    const isPdfMime = file.mimetype === "application/pdf";
    const isPdfExt = ext === ".pdf";
    if (!isPdfMime || !isPdfExt) {
      return cb(new Error("Only valid PDF files (.pdf) are allowed"));
    }
    cb(null, true);
  },
});

function handleMulterUpload(req, res, next) {
  pdfUpload.single("file")(req, res, (err) => {
    if (!err) return next();
    if (err instanceof multer.MulterError && err.code === "LIMIT_FILE_SIZE") {
      const maxMb = Math.round(MAX_QUESTION_BANK_PDF_BYTES / (1024 * 1024));
      return res.status(400).json({
        success: false,
        error: `PDF file size exceeds the ${maxMb} MB limit`,
      });
    }
    return res.status(400).json({
      success: false,
      error: err.message || "Invalid file upload",
    });
  });
}

function isValidObjectId(id) {
  return typeof id === "string" && mongoose.Types.ObjectId.isValid(id);
}

function isPdfBuffer(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 5) return false;
  return buffer.subarray(0, 5).toString("ascii") === "%PDF-";
}

function sanitizeOriginalFilename(name) {
  const base = path.basename(String(name || "question-bank.pdf"));
  const cleaned = base.replace(/[^\w.\- ()]/g, "_").trim();
  return cleaned || "question-bank.pdf";
}

function resolveSafePdfPathInDir(baseDir, storedFilename) {
  const safeName = path.basename(String(storedFilename || ""));
  if (!safeName || safeName !== storedFilename) return null;
  const resolved = path.resolve(baseDir, safeName);
  if (!resolved.startsWith(baseDir + path.sep)) return null;
  return resolved;
}

function resolveSafePdfPath(storedFilename) {
  return resolveSafePdfPathInDir(QUESTION_BANK_PDF_DIR, storedFilename);
}

function resolveExistingPdfPath(storedFilename) {
  const primary = resolveSafePdfPathInDir(QUESTION_BANK_PDF_DIR, storedFilename);
  if (primary && fs.existsSync(primary)) return primary;
  const legacy = resolveSafePdfPathInDir(LEGACY_QUESTION_BANK_PDF_DIR, storedFilename);
  if (legacy && fs.existsSync(legacy)) return legacy;
  return null;
}

async function safeUnlink(filePath) {
  if (!filePath) return;
  try {
    await fs.promises.unlink(filePath);
  } catch (err) {
    if (err?.code !== "ENOENT") {
      console.error("Failed to remove Question Bank PDF file:", err.message);
    }
  }
}

function serializePdfMeta(doc) {
  if (!doc) return null;
  return {
    id: doc._id,
    jobPostingId: doc.jobPostingId,
    originalFilename: doc.originalFilename,
    fileSize: doc.fileSize,
    mimeType: doc.mimeType,
    uploadedAt: doc.uploadedAt || doc.createdAt,
    uploadedBy: doc.uploadedBy,
  };
}

function serializeJobSummary(job) {
  return {
    _id: job._id,
    advtNo: job.advtNo,
    title: job.title,
    post: job.post,
    location: job.location,
    status: job.status,
    date: job.date,
    lastDate: job.lastDate,
    totalVacancies: job.totalVacancies,
    selectionProcess: job.selectionProcess,
    createdAt: job.createdAt,
  };
}

async function requirePaidApplicant(req, res, next) {
  try {
    if (!req.user || req.user.role !== "applicant") {
      return res.status(403).json({
        success: false,
        error: "Applicant access required",
      });
    }

    const paidExists = await Application.exists({
      createdBy: req.user.id,
      paymentStatus: "paid",
    });

    if (!paidExists) {
      return res.status(403).json({
        success: false,
        error: "Verified paid application is required to access Question Bank PDFs",
      });
    }

    next();
  } catch (error) {
    console.error("Paid applicant verification error:", error);
    return res.status(500).json({
      success: false,
      error: "Failed to verify applicant payment status",
    });
  }
}

function streamPdfResponse(req, res, pdfDoc) {
  const fullPath = resolveExistingPdfPath(pdfDoc.storedFilename);
  if (!fullPath) {
    return res.status(404).json({
      success: false,
      error: "PDF file not found on server",
    });
  }

  const forceDownload = req.query?.download === "1" || req.query?.download === "true";
  const disp = forceDownload ? "attachment" : "inline";
  const downloadName = sanitizeOriginalFilename(pdfDoc.originalFilename);

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("Content-Disposition", `${disp}; filename="${downloadName}"`);

  const stream = fs.createReadStream(fullPath);
  stream.on("error", (err) => {
    console.error("PDF stream error:", err.message);
    if (!res.headersSent) {
      res.status(500).json({ success: false, error: "Failed to read PDF file" });
    }
  });
  stream.pipe(res);
}

const router = express.Router();

/**
 * GET /api/question-bank-pdfs/admin/list
 * List all job postings with their Question Bank PDF metadata (if any)
 */
router.get(
  "/admin/list",
  authenticate,
  authorize("admin", "superadmin", "staff"),
  async (_req, res) => {
    try {
      const [jobs, pdfs] = await Promise.all([
        JobPosting.find().sort({ createdAt: -1 }).lean(),
        QuestionBankPdf.find().lean(),
      ]);

      const pdfMap = new Map(pdfs.map((p) => [String(p.jobPostingId), p]));
      const items = jobs.map((job) => ({
        job: serializeJobSummary(job),
        pdf: serializePdfMeta(pdfMap.get(String(job._id)) || null),
      }));

      res.json({ success: true, data: items });
    } catch (error) {
      console.error("Admin Question Bank PDF list error:", error);
      res.status(500).json({ success: false, error: "Failed to load Question Bank PDFs" });
    }
  }
);

/**
 * POST /api/question-bank-pdfs/admin/:jobPostingId
 * Upload a new Question Bank PDF for a job posting (fails with 409 if one already exists)
 */
router.post(
  "/admin/:jobPostingId",
  authenticate,
  authorize("admin", "superadmin", "staff"),
  handleMulterUpload,
  async (req, res) => {
    const { jobPostingId } = req.params;
    if (!isValidObjectId(jobPostingId)) {
      return res.status(400).json({ success: false, error: "Invalid job posting ID" });
    }
    if (!req.file) {
      return res.status(400).json({ success: false, error: "Please select a PDF file" });
    }
    if (!isPdfBuffer(req.file.buffer)) {
      return res.status(400).json({
        success: false,
        error: "Uploaded file is not a valid PDF document",
      });
    }

    let writtenPath = null;
    try {
      const [job, existing] = await Promise.all([
        JobPosting.findById(jobPostingId).select("_id").lean(),
        QuestionBankPdf.findOne({ jobPostingId }).select("_id").lean(),
      ]);

      if (!job) {
        return res.status(404).json({ success: false, error: "Job posting not found" });
      }
      if (existing) {
        return res.status(409).json({
          success: false,
          error: "A Question Bank PDF already exists for this job posting. Use Replace PDF instead.",
        });
      }

      const storedFilename = `qb_${jobPostingId}_${Date.now()}_${crypto.randomBytes(6).toString("hex")}.pdf`;
      writtenPath = resolveSafePdfPath(storedFilename);
      if (!writtenPath) {
        return res.status(400).json({ success: false, error: "Invalid storage path" });
      }

      await fs.promises.writeFile(writtenPath, req.file.buffer);

      const created = await QuestionBankPdf.create({
        jobPostingId,
        filePath: `storage/question-banks/${storedFilename}`,
        originalFilename: sanitizeOriginalFilename(req.file.originalname),
        storedFilename,
        fileSize: req.file.size,
        mimeType: "application/pdf",
        uploadedAt: new Date(),
        uploadedBy: req.user.id,
      });

      return res.status(201).json({
        success: true,
        message: "Question Bank PDF uploaded successfully",
        data: serializePdfMeta(created),
      });
    } catch (error) {
      await safeUnlink(writtenPath);
      console.error("Upload Question Bank PDF error:", error);
      if (error?.code === 11000) {
        return res.status(409).json({
          success: false,
          error: "A Question Bank PDF already exists for this job posting.",
        });
      }
      return res.status(500).json({ success: false, error: "Failed to upload Question Bank PDF" });
    }
  }
);

/**
 * PUT /api/question-bank-pdfs/admin/:jobPostingId
 * Replace existing Question Bank PDF (or create if missing); deletes old file only after save succeeds
 */
router.put(
  "/admin/:jobPostingId",
  authenticate,
  authorize("admin", "superadmin", "staff"),
  handleMulterUpload,
  async (req, res) => {
    const { jobPostingId } = req.params;
    if (!isValidObjectId(jobPostingId)) {
      return res.status(400).json({ success: false, error: "Invalid job posting ID" });
    }
    if (!req.file) {
      return res.status(400).json({ success: false, error: "Please select a PDF file" });
    }
    if (!isPdfBuffer(req.file.buffer)) {
      return res.status(400).json({
        success: false,
        error: "Uploaded file is not a valid PDF document",
      });
    }

    let writtenPath = null;
    try {
      const job = await JobPosting.findById(jobPostingId).select("_id").lean();
      if (!job) {
        return res.status(404).json({ success: false, error: "Job posting not found" });
      }

      const previous = await QuestionBankPdf.findOne({ jobPostingId }).lean();
      const previousPath = previous ? resolveExistingPdfPath(previous.storedFilename) : null;

      const storedFilename = `qb_${jobPostingId}_${Date.now()}_${crypto.randomBytes(6).toString("hex")}.pdf`;
      writtenPath = resolveSafePdfPath(storedFilename);
      if (!writtenPath) {
        return res.status(400).json({ success: false, error: "Invalid storage path" });
      }

      await fs.promises.writeFile(writtenPath, req.file.buffer);

      const updated = await QuestionBankPdf.findOneAndUpdate(
        { jobPostingId },
        {
          jobPostingId,
          filePath: `storage/question-banks/${storedFilename}`,
          originalFilename: sanitizeOriginalFilename(req.file.originalname),
          storedFilename,
          fileSize: req.file.size,
          mimeType: "application/pdf",
          uploadedAt: new Date(),
          uploadedBy: req.user.id,
        },
        { new: true, upsert: true, runValidators: true }
      );

      // Remove old file ONLY after DB save succeeds
      if (previousPath && previousPath !== writtenPath) {
        await safeUnlink(previousPath);
      }

      return res.json({
        success: true,
        message: "Question Bank PDF replaced successfully",
        data: serializePdfMeta(updated),
      });
    } catch (error) {
      await safeUnlink(writtenPath);
      console.error("Replace Question Bank PDF error:", error);
      return res.status(500).json({ success: false, error: "Failed to replace Question Bank PDF" });
    }
  }
);

/**
 * DELETE /api/question-bank-pdfs/admin/:jobPostingId
 * Delete Question Bank PDF metadata and physical file
 */
router.delete(
  "/admin/:jobPostingId",
  authenticate,
  authorize("admin", "superadmin", "staff"),
  async (req, res) => {
    const { jobPostingId } = req.params;
    if (!isValidObjectId(jobPostingId)) {
      return res.status(400).json({ success: false, error: "Invalid job posting ID" });
    }

    try {
      const deleted = await QuestionBankPdf.findOneAndDelete({ jobPostingId }).lean();
      if (!deleted) {
        return res.status(404).json({ success: false, error: "Question Bank PDF not found" });
      }

      const oldPath = resolveExistingPdfPath(deleted.storedFilename);
      await safeUnlink(oldPath);

      return res.json({
        success: true,
        message: "Question Bank PDF deleted successfully",
      });
    } catch (error) {
      console.error("Delete Question Bank PDF error:", error);
      return res.status(500).json({ success: false, error: "Failed to delete Question Bank PDF" });
    }
  }
);

/**
 * GET /api/question-bank-pdfs/admin/:jobPostingId/file
 * Authenticated admin PDF view/download endpoint
 */
router.get(
  "/admin/:jobPostingId/file",
  authenticate,
  authorize("admin", "superadmin", "staff"),
  async (req, res) => {
    const { jobPostingId } = req.params;
    if (!isValidObjectId(jobPostingId)) {
      return res.status(400).json({ success: false, error: "Invalid job posting ID" });
    }

    try {
      const pdfDoc = await QuestionBankPdf.findOne({ jobPostingId }).lean();
      if (!pdfDoc) {
        return res.status(404).json({ success: false, error: "Question Bank PDF not found" });
      }
      return streamPdfResponse(req, res, pdfDoc);
    } catch (error) {
      console.error("Admin stream PDF error:", error);
      return res.status(500).json({ success: false, error: "Failed to stream PDF" });
    }
  }
);

/**
 * GET /api/question-bank-pdfs/applicant/list
 * Paid applicant: list ALL applicant-visible (Active) job postings with associated PDF metadata
 */
router.get(
  "/applicant/list",
  authenticate,
  authorize("applicant"),
  requirePaidApplicant,
  async (_req, res) => {
    try {
      const [jobs, pdfs] = await Promise.all([
        JobPosting.find({ status: "Active" }).sort({ createdAt: -1 }).lean(),
        QuestionBankPdf.find().lean(),
      ]);

      const pdfMap = new Map(pdfs.map((p) => [String(p.jobPostingId), p]));
      const items = jobs.map((job) => ({
        job: serializeJobSummary(job),
        pdf: serializePdfMeta(pdfMap.get(String(job._id)) || null),
      }));

      res.json({ success: true, data: items });
    } catch (error) {
      console.error("Applicant Question Bank PDF list error:", error);
      res.status(500).json({ success: false, error: "Failed to load Question Bank PDFs" });
    }
  }
);

/**
 * GET /api/question-bank-pdfs/applicant/:jobPostingId/file
 * Paid applicant: view/download Question Bank PDF for any Active job posting
 */
router.get(
  "/applicant/:jobPostingId/file",
  authenticate,
  authorize("applicant"),
  requirePaidApplicant,
  async (req, res) => {
    const { jobPostingId } = req.params;
    if (!isValidObjectId(jobPostingId)) {
      return res.status(400).json({ success: false, error: "Invalid job posting ID" });
    }

    try {
      const job = await JobPosting.findOne({ _id: jobPostingId, status: "Active" })
        .select("_id")
        .lean();
      if (!job) {
        return res.status(404).json({ success: false, error: "Job posting not found" });
      }

      const pdfDoc = await QuestionBankPdf.findOne({ jobPostingId }).lean();
      if (!pdfDoc) {
        return res.status(404).json({ success: false, error: "Question Bank PDF not found" });
      }

      return streamPdfResponse(req, res, pdfDoc);
    } catch (error) {
      console.error("Applicant stream PDF error:", error);
      return res.status(500).json({ success: false, error: "Failed to stream PDF" });
    }
  }
);

export default router;
