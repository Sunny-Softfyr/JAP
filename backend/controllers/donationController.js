import crypto from "crypto";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";
import DonationPurpose from "../models/DonationPurpose.js";
import Donation from "../models/Donation.js";
import SampleDonation from "../models/SampleDonation.js";
import DonationPayment from "../models/DonationPayment.js";
import DonationAuditLog from "../models/DonationAuditLog.js";
import User from "../models/User.js";
import Application from "../models/Application.js";
import ConsolidatedCertificate from "../models/ConsolidatedCertificate.js";
import DonationCertificate from "../models/DonationCertificate.js";
import { verifyToken, extractToken } from "../utils/jwt.js";
import {
  getRazorpayCredentials,
  getRazorpayInstance,
  getRazorpayKeyId,
  getWebhookSecret,
} from "../utils/razorpay.js";
import { generateDonationCertificatePdf } from "../utils/donationCertificatePdf.js";
import { getCertificateOrgConfig } from "../utils/certificateConfig.js";
import {
  isCertificateTestPreviewEnabled,
  issueOrGetDonationCertificate,
  issueOrGetApplicationCertificate,
  generateGuestCertificateToken,
  verifyGuestCertificateToken,
} from "../utils/consolidatedCertificateService.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const DONATION_MIN_AMOUNT = 10;
export const DONATION_MAX_AMOUNT = 500000;
export const RECOMMENDED_AMOUNTS = [10, 20, 50, 100, 150, 200];
export const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]$/;

export function normalizePan(value) {
  return typeof value === "string" ? value.trim().toUpperCase() : "";
}

export function maskPan(pan) {
  const clean = normalizePan(pan);
  if (!PAN_REGEX.test(clean)) return null;
  return `${clean.slice(0, 2)}XXXXX${clean.slice(7)}`;
}

const PURPOSE_UPLOAD_DIR = path.join(__dirname, "../uploads/donations/purposes");
if (!fs.existsSync(PURPOSE_UPLOAD_DIR)) {
  fs.mkdirSync(PURPOSE_UPLOAD_DIR, { recursive: true });
}

function escapeRegex(value = "") {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function timingSafeHexCompare(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || !a || !b) return false;
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function validateImageMagicBytes(buffer, mimetype) {
  if (!buffer || buffer.length < 12) return false;
  const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  const isPng =
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a;
  const isGif =
    buffer[0] === 0x47 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x38;
  const isWebp =
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP";

  if (mimetype === "image/jpeg" || mimetype === "image/jpg") return isJpeg;
  if (mimetype === "image/png") return isPng;
  if (mimetype === "image/gif") return isGif;
  if (mimetype === "image/webp") return isWebp;
  return false;
}

function getEndOfDay(dateVal) {
  const d = new Date(dateVal);
  d.setHours(23, 59, 59, 999);
  return d;
}

function getStartOfDay(dateVal) {
  const d = new Date(dateVal);
  d.setHours(0, 0, 0, 0);
  return d;
}

function isPurposeCurrentlyActive(purpose, now = new Date()) {
  if (!purpose || purpose.status !== "active" || purpose.isArchived) return false;
  const start = getStartOfDay(purpose.startDate);
  const end = getEndOfDay(purpose.endDate);
  return now >= start && now <= end;
}

function generateDonationReference() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `JAP-DON-${y}${m}${d}-${rand}`;
}

async function writeAuditLog({ action, entityType, entityId = "", req = null, actor = null, details = {} }) {
  try {
    const effectiveActor = actor || req?.user || null;
    await DonationAuditLog.create({
      action,
      entityType,
      entityId: String(entityId || ""),
      actorId: effectiveActor?.id || null,
      actorRole: effectiveActor?.role || (req ? "public" : "system"),
      actorEmail: effectiveActor?.email || "",
      details,
      ipAddress: req?.ip || "",
    });
  } catch (err) {
    console.error("DonationAuditLog write error:", err.message);
  }
}

/* ============================================================================
 * PUBLIC DONATION ENDPOINTS
 * ==========================================================================*/

/**
 * GET /api/donations/purposes
 * Returns only active, unarchived, date-valid purposes + server donation limits.
 */
export async function getPublicPurposes(req, res) {
  try {
    const now = new Date();
    const candidates = await DonationPurpose.find({
      status: "active",
      isArchived: { $ne: true },
    })
      .select("title titleHi description descriptionHi image startDate endDate minAmount maxAmount status isArchived")
      .sort({ createdAt: -1 })
      .lean();

    const activePurposes = candidates.filter((p) => isPurposeCurrentlyActive(p, now));

    return res.json({
      success: true,
      data: {
        purposes: activePurposes,
        config: {
          minAmount: DONATION_MIN_AMOUNT,
          maxAmount: DONATION_MAX_AMOUNT,
          recommendedAmounts: RECOMMENDED_AMOUNTS,
          currency: "INR",
        },
      },
    });
  } catch (error) {
    console.error("Error fetching public donation purposes:", error.message);
    return res.status(500).json({
      success: false,
      error: "Failed to load donation purposes",
    });
  }
}

/**
 * GET /api/donations/recent
 * Public endpoint returning latest successful donations with privacy controls,
 * supplemented by a bounded rotating batch of clearly labeled sample display records.
 */
export async function getRecentPublicDonations(req, res) {
  try {
    const MAX_BATCH_SIZE = 15;
    const records = await Donation.find({
      paymentStatus: "paid",
      donationStatus: "completed",
    })
      .sort({ verifiedAt: -1, createdAt: -1 })
      .limit(MAX_BATCH_SIZE)
      .select(
        "donorName amount purposeSnapshot.title purposeSnapshot.titleHi showDonorNamePublic showAmountPublic isAnonymous verifiedAt updatedAt createdAt"
      )
      .lean();

    const realContributions = records.map((doc) => {
      const trimmedName = doc.donorName ? String(doc.donorName).trim() : "";
      const isAnonymous =
        doc.isAnonymous === true ||
        doc.showDonorNamePublic === false ||
        !trimmedName;
      const canShowName = !isAnonymous;
      const canShowAmount =
        doc.showAmountPublic !== false &&
        typeof doc.amount === "number" &&
        doc.amount > 0;

      return {
        id: String(doc._id),
        donorName: canShowName ? trimmedName : null,
        isAnonymous,
        amount: canShowAmount ? doc.amount : null,
        purposeTitle: doc.purposeSnapshot?.title || "",
        purposeTitleHi: doc.purposeSnapshot?.titleHi || "",
        donatedAt: doc.verifiedAt || doc.updatedAt || doc.createdAt,
        isSample: false,
      };
    });

    let sampleContributions = [];
    const sampleNeeded = MAX_BATCH_SIZE - realContributions.length;

    if (sampleNeeded > 0) {
      const totalSamples = await SampleDonation.countDocuments({ isActive: true });
      if (totalSamples > 0) {
        const batchSize = Math.min(sampleNeeded, totalSamples);
        const rotationStep = Math.floor(Date.now() / 30000);
        const skip = (rotationStep * batchSize) % totalSamples;

        let sampleDocs = await SampleDonation.find({ isActive: true })
          .sort({ sampleIndex: 1 })
          .skip(skip)
          .limit(batchSize)
          .select("donorName amount purposeTitle purposeTitleHi isAnonymous isSample")
          .lean();

        if (sampleDocs.length < batchSize) {
          const remaining = batchSize - sampleDocs.length;
          const wrapDocs = await SampleDonation.find({ isActive: true })
            .sort({ sampleIndex: 1 })
            .limit(remaining)
            .select("donorName amount purposeTitle purposeTitleHi isAnonymous isSample")
            .lean();
          sampleDocs = [...sampleDocs, ...wrapDocs];
        }

        sampleContributions = sampleDocs.map((doc) => ({
          id: `sample_${doc._id}`,
          donorName: doc.donorName,
          isAnonymous: Boolean(doc.isAnonymous),
          amount: doc.amount,
          purposeTitle: doc.purposeTitle || "",
          purposeTitleHi: doc.purposeTitleHi || "",
          donatedAt: null,
          isSample: true,
          sampleLabel: "Sample",
          sampleLabelHi: "उदाहरण",
        }));
      }
    }

    return res.json({
      success: true,
      data: {
        contributions: [...realContributions, ...sampleContributions],
      },
    });
  } catch (error) {
    console.error("Error fetching recent public donations:", error.message);
    return res.status(500).json({
      success: false,
      error: "Failed to load recent contributions",
    });
  }
}

/**
 * POST /api/donations/create-order
 * Validates donor input, active purpose, server amount bounds, policy acceptance,
 * creates/updates pending Donation + DonationPayment and creates Razorpay order.
 */
export async function createDonationOrder(req, res) {
  try {
    const {
      purposeId,
      donorName,
      donorEmail,
      donorPhone,
      donorPan,
      permanentAddress,
      amount,
      policyAccepted,
      preferredLanguage,
      retryDonationId,
      requireAuth,
    } = req.body || {};

    // Optional / Portal-enforced session resolution (never trust donorUserId from req.body)
    let donorUserId = null;
    const authHeader = req.headers.authorization;
    if (authHeader || requireAuth === true) {
      const token = extractToken(authHeader);
      const decoded = token ? verifyToken(token) : null;
      if (
        !decoded ||
        !decoded.id ||
        !/^[0-9a-fA-F]{24}$/.test(String(decoded.id)) ||
        decoded.purpose === "application_payment" ||
        decoded.scope === "application_payment"
      ) {
        return res.status(401).json({
          success: false,
          code: "AUTH_REQUIRED",
          error: "Session expired",
          message: "Your session has expired. Please log in again before donating.",
        });
      }
      const authUser = await User.findById(decoded.id).select("_id role").lean();
      if (!authUser) {
        return res.status(401).json({
          success: false,
          code: "AUTH_REQUIRED",
          error: "Session expired",
          message: "Your session has expired. Please log in again before donating.",
        });
      }
      if (requireAuth === true && !["applicant", "donor"].includes(authUser.role)) {
        return res.status(403).json({
          success: false,
          error: "Access denied",
          message: "Only applicant or donor accounts can use this portal donation flow.",
        });
      }
      if (["applicant", "donor"].includes(authUser.role)) {
        donorUserId = authUser._id;
      }
    }

    const cleanName = typeof donorName === "string" ? donorName.trim().replace(/\s+/g, " ") : "";
    const cleanEmail = typeof donorEmail === "string" ? donorEmail.trim().toLowerCase() : "";
    const cleanPhone = typeof donorPhone === "string" ? donorPhone.trim().replace(/[\s-]/g, "") : "";
    const cleanPan = normalizePan(donorPan);
    const cleanAddress = typeof permanentAddress === "string" ? permanentAddress.trim().replace(/\s+/g, " ") : "";
    const lang = preferredLanguage === "en" ? "en" : "hi";

    if (!purposeId || !mongoose.Types.ObjectId.isValid(purposeId)) {
      return res.status(400).json({
        success: false,
        error: "Validation failed",
        message: "Please select a valid donation purpose",
      });
    }

    if (cleanName.length < 2 || cleanName.length > 120) {
      return res.status(400).json({
        success: false,
        error: "Validation failed",
        message: "Full name must be between 2 and 120 characters",
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        error: "Validation failed",
        message: "Please provide a valid email address",
      });
    }

    if (!/^\d{10}$/.test(cleanPhone)) {
      return res.status(400).json({
        success: false,
        error: "Validation failed",
        message: "Phone number must be a valid 10-digit mobile number",
      });
    }

    if (!PAN_REGEX.test(cleanPan)) {
      return res.status(400).json({
        success: false,
        error: "Validation failed",
        message: "Please provide a valid 10-character PAN number (e.g. ABCDE1234F)",
      });
    }

    if (cleanAddress.length < 5 || cleanAddress.length > 500) {
      return res.status(400).json({
        success: false,
        error: "Validation failed",
        message: "Permanent address must be between 5 and 500 characters",
      });
    }

    if (policyAccepted !== true) {
      return res.status(400).json({
        success: false,
        error: "Validation failed",
        message: "Please acknowledge the non-refundable donation policy before proceeding",
      });
    }

    const purpose = await DonationPurpose.findById(purposeId).lean();
    if (!isPurposeCurrentlyActive(purpose)) {
      return res.status(400).json({
        success: false,
        error: "Purpose unavailable",
        message: "The selected donation purpose is currently inactive or expired",
      });
    }

    const minAllowed = Math.max(DONATION_MIN_AMOUNT, Number(purpose.minAmount || DONATION_MIN_AMOUNT));
    const maxAllowed = Math.min(DONATION_MAX_AMOUNT, Number(purpose.maxAmount || DONATION_MAX_AMOUNT));

    const parsedAmount = Number(amount);
    if (!Number.isFinite(parsedAmount) || !Number.isInteger(parsedAmount)) {
      return res.status(400).json({
        success: false,
        error: "Validation failed",
        message: "Donation amount must be a valid whole number in INR",
      });
    }

    if (parsedAmount < minAllowed || parsedAmount > maxAllowed) {
      return res.status(400).json({
        success: false,
        error: "Invalid amount",
        message: `Donation amount must be between ₹${minAllowed} and ₹${maxAllowed}`,
      });
    }

    const amountInPaise = Math.round(parsedAmount * 100);

    const razorpay = await getRazorpayInstance();
    const credentials = await getRazorpayCredentials();
    if (!razorpay || !credentials.keyId || !credentials.keySecret) {
      return res.status(503).json({
        success: false,
        error: "Payment gateway unavailable",
        message: "Razorpay credentials are not configured. Please contact the administrator.",
      });
    }

    const keyIdStr = String(credentials.keyId || "");
    const isTestOrder = Boolean(credentials.isTestMode) || keyIdStr.startsWith("rzp_test_");
    const keyMode = isTestOrder ? "test" : (keyIdStr.startsWith("rzp_live_") ? "live" : "unknown");

    const purposeSnapshot = {
      title: purpose.title,
      titleHi: purpose.titleHi || "",
      description: purpose.description || "",
      descriptionHi: purpose.descriptionHi || "",
      image: purpose.image || "",
      startDate: purpose.startDate,
      endDate: purpose.endDate,
    };

    let donation = null;
    if (retryDonationId && mongoose.Types.ObjectId.isValid(retryDonationId)) {
      const existing = await Donation.findById(retryDonationId);
      if (existing) {
        if (existing.paymentStatus === "paid") {
          return res.status(409).json({
            success: false,
            error: "Already paid",
            message: "This donation has already been paid and verified.",
          });
        }
        // Reuse unpaid donation only if same donor email/phone and matching donorUserId to prevent hijacking
        const ownerMatches =
          (!existing.donorUserId && !donorUserId) ||
          (existing.donorUserId && donorUserId && existing.donorUserId.toString() === donorUserId.toString());
        if (ownerMatches && existing.donorEmail === cleanEmail && existing.donorPhone === cleanPhone) {
          existing.donorName = cleanName;
          existing.donorPan = cleanPan;
          existing.permanentAddress = cleanAddress;
          existing.purposeId = purpose._id;
          existing.purposeSnapshot = purposeSnapshot;
          existing.amount = parsedAmount;
          existing.amountInPaise = amountInPaise;
          existing.donationStatus = "initiated";
          existing.paymentStatus = "created";
          existing.policyAccepted = true;
          existing.policyAcceptedAt = new Date();
          existing.preferredLanguage = lang;
          existing.isTestMode = isTestOrder;
          existing.keyMode = keyMode;
          donation = existing;
        }
      }
    }

    if (!donation) {
      let ref = generateDonationReference();
      // Guarantee collision-free reference
      for (let i = 0; i < 3; i++) {
        const exists = await Donation.exists({ donationReference: ref });
        if (!exists) break;
        ref = generateDonationReference();
      }

      donation = await Donation.create({
        donationReference: ref,
        donorUserId: donorUserId || null,
        donorName: cleanName,
        donorEmail: cleanEmail,
        donorPhone: cleanPhone,
        donorPan: cleanPan,
        permanentAddress: cleanAddress,
        purposeId: purpose._id,
        purposeSnapshot,
        amount: parsedAmount,
        amountInPaise,
        currency: "INR",
        donationStatus: "initiated",
        paymentStatus: "created",
        policyAccepted: true,
        policyAcceptedAt: new Date(),
        preferredLanguage: lang,
        isTestMode: isTestOrder,
        keyMode,
      });
    }

    if (donorUserId) {
      await User.updateOne(
        { _id: donorUserId, $or: [{ pan: { $exists: false } }, { pan: "" }, { pan: null }] },
        { $set: { pan: cleanPan } }
      ).catch(() => {});
    }

    const order = await razorpay.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt: donation.donationReference.slice(0, 40),
      notes: {
        type: "donation",
        donationId: donation._id.toString(),
        donationReference: donation.donationReference,
        purposeId: purpose._id.toString(),
        purposeTitle: purpose.title.slice(0, 120),
      },
    });

    donation.razorpayOrderId = order.id;
    donation.paymentReference = order.id;
    await donation.save();

    await DonationPayment.create({
      donationId: donation._id,
      razorpayOrderId: order.id,
      amount: parsedAmount,
      amountInPaise,
      currency: "INR",
      paymentStatus: "created",
      signatureVerificationStatus: "pending",
      webhookVerificationStatus: "pending",
      isTestMode: isTestOrder,
      keyMode,
    });

    return res.status(201).json({
      success: true,
      data: {
        donationId: donation._id,
        donationReference: donation.donationReference,
        orderId: order.id,
        amount: amountInPaise,
        amountInRupees: parsedAmount,
        currency: "INR",
        keyId: credentials.keyId,
        isTestMode: isTestOrder,
        purposeTitle: purpose.title,
        purposeTitleHi: purpose.titleHi || "",
      },
    });
  } catch (error) {
    console.error("Create donation order error:", error.message);
    return res.status(500).json({
      success: false,
      error: "Failed to create donation order",
      message: error.message || "Payment gateway error",
    });
  }
}

/**
 * Helper to apply verified payment atomically from either checkout verification,
 * webhook, or API reconciliation.
 */
async function reconcilePaidDonation({
  donationId,
  orderId,
  paymentId,
  paymentMethod = "",
  source = "checkout_callback",
  signatureVerified = false,
  webhookVerified = false,
}) {
  const now = new Date();
  const donationUpdate = {
    $set: {
      paymentStatus: "paid",
      donationStatus: "completed",
      razorpayOrderId: orderId,
      razorpayPaymentId: paymentId,
      paymentReference: paymentId,
      ...(webhookVerified ? { webhookVerifiedAt: now } : {}),
    },
  };

  // Atomically mark Donation paid if not already paid with another payment ID
  let updatedDonation = await Donation.findOneAndUpdate(
    {
      _id: donationId,
      paymentStatus: { $ne: "paid" },
    },
    donationUpdate,
    { new: true }
  );

  if (!updatedDonation) {
    // Either already paid or not found
    updatedDonation = await Donation.findById(donationId);
    if (!updatedDonation) return null;
    if (updatedDonation.paymentStatus === "paid" && webhookVerified && !updatedDonation.webhookVerifiedAt) {
      updatedDonation.webhookVerifiedAt = now;
      await updatedDonation.save();
    }
  } else {
    if (!updatedDonation.verifiedAt) {
      updatedDonation.verifiedAt = now;
      await updatedDonation.save();
    }
  }

  const existingPaymentRecord = await DonationPayment.findOne({ razorpayOrderId: orderId });
  if (existingPaymentRecord) {
    const nextSigStatus = signatureVerified ? "verified" : existingPaymentRecord.signatureVerificationStatus;
    const nextWebhookStatus = webhookVerified ? "verified" : existingPaymentRecord.webhookVerificationStatus;
    let nextVerifiedBy = existingPaymentRecord.verifiedBy;
    if (nextSigStatus === "verified" && nextWebhookStatus === "verified") {
      nextVerifiedBy = "both";
    } else if (source === "webhook") {
      nextVerifiedBy = existingPaymentRecord.verifiedBy === "checkout_callback" ? "both" : "webhook";
    } else if (source === "checkout_callback") {
      nextVerifiedBy = existingPaymentRecord.verifiedBy === "webhook" ? "both" : "checkout_callback";
    } else if (nextVerifiedBy === "none") {
      nextVerifiedBy = source;
    }

    await DonationPayment.updateOne(
      { _id: existingPaymentRecord._id },
      {
        $set: {
          razorpayPaymentId: paymentId,
          paymentStatus: "paid",
          signatureVerificationStatus: nextSigStatus,
          webhookVerificationStatus: nextWebhookStatus,
          verifiedBy: nextVerifiedBy,
          ...(paymentMethod ? { paymentMethod } : {}),
        },
      }
    );
  }

  if (updatedDonation?._id) {
    try {
      await issueOrGetDonationCertificate(updatedDonation._id);
    } catch (err) {
      console.error("Donation certificate sync error:", err.message);
    }
  }

  return updatedDonation;
}

/**
 * POST /api/donations/verify-payment
 * Verifies Razorpay checkout callback HMAC-SHA256 signature AND fetches payment
 * directly from Razorpay API to verify order ownership, amount, currency, and captured status.
 */
export async function verifyDonationPayment(req, res) {
  try {
    const {
      donationId,
      razorpay_order_id: orderId,
      razorpay_payment_id: paymentId,
      razorpay_signature: signature,
    } = req.body || {};

    if (!donationId || !mongoose.Types.ObjectId.isValid(donationId)) {
      return res.status(400).json({ success: false, error: "Valid donationId is required" });
    }
    if (!orderId || !paymentId || !signature) {
      return res.status(400).json({
        success: false,
        error: "Validation failed",
        message: "razorpay_order_id, razorpay_payment_id, and razorpay_signature are required",
      });
    }

    const donation = await Donation.findById(donationId);
    if (!donation) {
      return res.status(404).json({ success: false, error: "Donation record not found" });
    }

    // Verify order ownership: orderId must belong to this donation
    const paymentRecord = await DonationPayment.findOne({ donationId: donation._id, razorpayOrderId: orderId });
    if (!paymentRecord && donation.razorpayOrderId !== orderId) {
      await writeAuditLog({
        action: "PAYMENT_ORDER_OWNERSHIP_MISMATCH",
        entityType: "Donation",
        entityId: donation._id,
        req,
        details: { orderId },
      });
      return res.status(400).json({
        success: false,
        error: "Order mismatch",
        message: "Razorpay order does not belong to this donation",
      });
    }

    // Prevent the same Razorpay payment ID from attaching to multiple donations
    const duplicateAcrossDonations = await Donation.findOne({
      razorpayPaymentId: paymentId,
      _id: { $ne: donation._id },
    }).lean();
    if (duplicateAcrossDonations) {
      await writeAuditLog({
        action: "DUPLICATE_PAYMENT_ID_BLOCKED",
        entityType: "DonationPayment",
        entityId: paymentId,
        req,
        details: { targetDonationId: donation._id.toString() },
      });
      return res.status(409).json({
        success: false,
        error: "Duplicate payment reference",
        message: "This Razorpay payment ID is already associated with another donation",
      });
    }

    const credentials = await getRazorpayCredentials();
    if (!credentials.keySecret) {
      return res.status(503).json({
        success: false,
        error: "Gateway credentials missing",
        message: "Unable to verify signature because payment secret is not configured",
      });
    }

    // 1. Official HMAC-SHA256 signature verification
    const expectedSignature = crypto
      .createHmac("sha256", credentials.keySecret)
      .update(`${orderId}|${paymentId}`)
      .digest("hex");

    if (!timingSafeHexCompare(expectedSignature, String(signature))) {
      if (paymentRecord) {
        await DonationPayment.updateOne(
          { _id: paymentRecord._id },
          {
            $set: {
              signatureVerificationStatus: "failed",
              failureReason: "Invalid checkout signature",
            },
          }
        );
      }
      await writeAuditLog({
        action: "PAYMENT_SIGNATURE_INVALID",
        entityType: "Donation",
        entityId: donation._id,
        req,
        details: { orderId },
      });
      return res.status(400).json({
        success: false,
        error: "Invalid payment signature",
        message: "Payment verification failed due to invalid signature",
      });
    }

    // Idempotent shortcut if already paid with exact same payment ID
    if (donation.paymentStatus === "paid" && donation.razorpayPaymentId === paymentId) {
      if (paymentRecord && paymentRecord.signatureVerificationStatus !== "verified") {
        await DonationPayment.updateOne(
          { _id: paymentRecord._id },
          {
            $set: {
              signatureVerificationStatus: "verified",
              verifiedBy: paymentRecord.webhookVerificationStatus === "verified" ? "both" : "checkout_callback",
            },
          }
        );
      }
      return res.json({
        success: true,
        status: "paid",
        message: "Donation payment already verified",
        data: {
          donationId: donation._id,
          donationReference: donation.donationReference,
          donorName: donation.donorName,
          amount: donation.amount,
          currency: donation.currency,
          purposeTitle: donation.purposeSnapshot?.title || "",
          purposeTitleHi: donation.purposeSnapshot?.titleHi || "",
          paymentStatus: "paid",
          donationStatus: donation.donationStatus,
          razorpayOrderId: orderId,
          razorpayPaymentId: paymentId,
          verifiedAt: donation.verifiedAt,
        },
      });
    }

    // 2. Independently fetch payment from Razorpay Orders/Payments API
    const razorpay = await getRazorpayInstance();
    if (!razorpay) {
      return res.status(503).json({
        success: false,
        error: "Payment gateway unavailable",
        message: "Razorpay instance could not be initialized for server verification",
      });
    }

    let rzPayment;
    try {
      rzPayment = await razorpay.payments.fetch(paymentId);
    } catch (fetchErr) {
      console.error("Razorpay payment fetch failed:", fetchErr?.message || fetchErr);
      // Keep pending rather than falsely succeeding
      await Donation.updateOne(
        { _id: donation._id, paymentStatus: { $in: ["created", "failed"] } },
        { $set: { paymentStatus: "pending", donationStatus: "pending", razorpayPaymentId: paymentId } }
      );
      if (paymentRecord) {
        await DonationPayment.updateOne(
          { _id: paymentRecord._id },
          {
            $set: {
              razorpayPaymentId: paymentId,
              signatureVerificationStatus: "verified",
              paymentStatus: "pending",
              failureReason: "Awaiting gateway confirmation",
            },
          }
        );
      }
      return res.status(202).json({
        success: true,
        status: "pending",
        message: "Payment signature verified. Confirmation is pending from gateway.",
        data: {
          donationId: donation._id,
          donationReference: donation.donationReference,
          paymentStatus: "pending",
          donationStatus: "pending",
        },
      });
    }

    // Verify order ownership, amount, and currency from Razorpay authoritative object
    if (rzPayment.order_id !== orderId) {
      return res.status(400).json({
        success: false,
        error: "Order ownership mismatch",
        message: "Payment does not belong to the expected Razorpay order",
      });
    }

    if (Number(rzPayment.amount) !== Number(donation.amountInPaise) || String(rzPayment.currency).toUpperCase() !== donation.currency) {
      await writeAuditLog({
        action: "PAYMENT_AMOUNT_MISMATCH",
        entityType: "Donation",
        entityId: donation._id,
        req,
        details: {
          expectedPaise: donation.amountInPaise,
          receivedPaise: rzPayment.amount,
          receivedCurrency: rzPayment.currency,
        },
      });
      if (paymentRecord) {
        await DonationPayment.updateOne(
          { _id: paymentRecord._id },
          {
            $set: {
              paymentStatus: "failed",
              signatureVerificationStatus: "failed",
              failureReason: "Payment amount or currency mismatch",
            },
          }
        );
      }
      return res.status(400).json({
        success: false,
        error: "Amount mismatch",
        message: "Verified gateway amount does not match donation order amount",
      });
    }

    if (rzPayment.status === "captured") {
      const updated = await reconcilePaidDonation({
        donationId: donation._id,
        orderId,
        paymentId,
        paymentMethod: rzPayment.method || "",
        source: "checkout_callback",
        signatureVerified: true,
      });

      await writeAuditLog({
        action: "PAYMENT_VERIFIED",
        entityType: "Donation",
        entityId: donation._id,
        req,
        details: {
          donationReference: updated.donationReference,
          amount: updated.amount,
          method: rzPayment.method || "",
          source: "checkout_callback",
        },
      });

      let cert = null;
      try {
        cert = await issueOrGetDonationCertificate(updated._id);
      } catch (certErr) {
        console.error("Verify payment certificate issue error:", certErr.message);
      }

      const certAvailable = Boolean(
        cert && (!cert.isTestMode || isCertificateTestPreviewEnabled())
      );

      const certDownloadToken = certAvailable
        ? generateGuestCertificateToken(
            updated._id,
            updated.razorpayPaymentId || paymentId
          )
        : null;

      return res.json({
        success: true,
        status: "paid",
        message: "Payment verified successfully",
        data: {
          donationId: updated._id,
          donationReference: updated.donationReference,
          donorName: updated.donorName,
          amount: updated.amount,
          currency: updated.currency,
          purposeTitle: updated.purposeSnapshot?.title || "",
          purposeTitleHi: updated.purposeSnapshot?.titleHi || "",
          paymentStatus: updated.paymentStatus,
          donationStatus: updated.donationStatus,
          certificateDownloadToken: certDownloadToken,
          razorpayOrderId: updated.razorpayOrderId,
          razorpayPaymentId: updated.razorpayPaymentId,
          verifiedAt: updated.verifiedAt,
        },
      });
    }

    if (rzPayment.status === "authorized" || rzPayment.status === "created") {
      await Donation.updateOne(
        { _id: donation._id, paymentStatus: { $ne: "paid" } },
        {
          $set: {
            paymentStatus: "pending",
            donationStatus: "pending",
            razorpayPaymentId: paymentId,
          },
        }
      );
      if (paymentRecord) {
        await DonationPayment.updateOne(
          { _id: paymentRecord._id },
          {
            $set: {
              razorpayPaymentId: paymentId,
              paymentStatus: "pending",
              signatureVerificationStatus: "verified",
              paymentMethod: rzPayment.method || "",
            },
          }
        );
      }
      return res.status(202).json({
        success: true,
        status: "pending",
        message: "Payment is authorized and pending final capture confirmation.",
        data: {
          donationId: donation._id,
          donationReference: donation.donationReference,
          donorName: donation.donorName,
          amount: donation.amount,
          currency: donation.currency,
          purposeTitle: donation.purposeSnapshot?.title || "",
          purposeTitleHi: donation.purposeSnapshot?.titleHi || "",
          paymentStatus: "pending",
          donationStatus: "pending",
          razorpayOrderId: orderId,
        },
      });
    }

    // Gateway reports failure or refunded
    const failReason = rzPayment.error_description || rzPayment.error_reason || `Gateway status: ${rzPayment.status}`;
    await Donation.updateOne(
      { _id: donation._id, paymentStatus: { $ne: "paid" } },
      { $set: { paymentStatus: "failed", donationStatus: "failed", razorpayPaymentId: paymentId } }
    );
    if (paymentRecord) {
      await DonationPayment.updateOne(
        { _id: paymentRecord._id },
        {
          $set: {
            razorpayPaymentId: paymentId,
            paymentStatus: "failed",
            signatureVerificationStatus: "verified",
            failureReason: failReason,
          },
        }
      );
    }

    return res.status(400).json({
      success: false,
      status: "failed",
      error: "Payment failed",
      message: failReason,
    });
  } catch (error) {
    console.error("Verify donation payment error:", error.message);
    return res.status(500).json({
      success: false,
      error: "Payment verification failed",
      message: error.message || "Internal server error",
    });
  }
}

/**
 * POST /api/donations/report-failure
 * Safely records user cancellation or checkout failure for an unpaid order.
 * Never alters an already paid donation.
 */
export async function reportDonationFailure(req, res) {
  try {
    const { donationId, orderId, reason, status } = req.body || {};
    if (!donationId || !mongoose.Types.ObjectId.isValid(donationId) || !orderId) {
      return res.status(400).json({ success: false, error: "Invalid failure report parameters" });
    }

    const nextStatus = status === "cancelled" ? "cancelled" : "failed";
    const safeReason = typeof reason === "string" ? reason.trim().slice(0, 300) : "Payment not completed";

    const updated = await Donation.findOneAndUpdate(
      {
        _id: donationId,
        razorpayOrderId: orderId,
        paymentStatus: { $in: ["created", "pending"] },
      },
      {
        $set: {
          paymentStatus: nextStatus,
          donationStatus: nextStatus,
        },
      },
      { new: true }
    );

    if (updated) {
      await DonationPayment.updateOne(
        {
          donationId: updated._id,
          razorpayOrderId: orderId,
          paymentStatus: { $in: ["created", "pending"] },
        },
        {
          $set: {
            paymentStatus: nextStatus,
            failureReason: safeReason,
          },
        }
      );
      await writeAuditLog({
        action: nextStatus === "cancelled" ? "PAYMENT_CANCELLED" : "PAYMENT_FAILED",
        entityType: "Donation",
        entityId: updated._id,
        req,
        details: { orderId, reason: safeReason },
      });
    }

    return res.json({
      success: true,
      data: {
        paymentStatus: updated?.paymentStatus || "unchanged",
        donationStatus: updated?.donationStatus || "unchanged",
      },
    });
  } catch (error) {
    console.error("Report donation failure error:", error.message);
    return res.status(500).json({ success: false, error: "Failed to record payment status" });
  }
}

/**
 * GET /api/donations/status/:donationId
 * Public status check endpoint. Never exposes donor PII (email, phone, address).
 * When still pending, attempts safe server-side reconciliation via Razorpay API.
 */
export async function getPublicDonationStatus(req, res) {
  try {
    const { donationId } = req.params;
    const { orderId } = req.query;

    if (!donationId || !mongoose.Types.ObjectId.isValid(donationId)) {
      return res.status(400).json({ success: false, error: "Invalid donationId" });
    }

    let donation = await Donation.findById(donationId).lean();
    if (!donation) {
      return res.status(404).json({ success: false, error: "Donation not found" });
    }

    // If pending or initiated and orderId exists, try active Razorpay server check
    if (
      ["created", "pending"].includes(donation.paymentStatus) &&
      donation.razorpayOrderId
    ) {
      try {
        const razorpay = await getRazorpayInstance();
        if (razorpay) {
          const orderPayments = await razorpay.orders.fetchPayments(donation.razorpayOrderId);
          const captured = orderPayments?.items?.find(
            (p) =>
              p.status === "captured" &&
              Number(p.amount) === Number(donation.amountInPaise) &&
              String(p.currency).toUpperCase() === donation.currency
          );
          if (captured) {
            const dup = await Donation.findOne({
              razorpayPaymentId: captured.id,
              _id: { $ne: donation._id },
            }).lean();
            if (!dup) {
              const reconciled = await reconcilePaidDonation({
                donationId: donation._id,
                orderId: donation.razorpayOrderId,
                paymentId: captured.id,
                paymentMethod: captured.method || "",
                source: "api_reconcile",
              });
              if (reconciled) {
                donation = reconciled.toObject();
                await writeAuditLog({
                  action: "PAYMENT_RECONCILED_STATUS_POLL",
                  entityType: "Donation",
                  entityId: donation._id,
                  req,
                  details: { donationReference: donation.donationReference },
                });
              }
            }
          }
        }
      } catch (pollErr) {
        console.warn("Razorpay status reconcile warning:", pollErr?.message || pollErr);
      }
    }

    // Strictly return non-PII summary. Donor first/display name only returned if caller presents matching orderId.
    const orderMatches = orderId && donation.razorpayOrderId && String(orderId) === donation.razorpayOrderId;
    let certDownloadToken = null;
    if (orderMatches && donation.paymentStatus === "paid" && donation.razorpayPaymentId) {
      try {
        const cert = await issueOrGetDonationCertificate(donation._id);
        if (cert && (!cert.isTestMode || isCertificateTestPreviewEnabled())) {
          certDownloadToken = generateGuestCertificateToken(donation._id, donation.razorpayPaymentId);
        }
      } catch (certErr) {
        console.error("Public status certificate issue error:", certErr.message);
      }
    }

    return res.json({
      success: true,
      data: {
        donationId: donation._id,
        donationReference: donation.donationReference,
        ...(orderMatches ? { donorName: donation.donorName } : {}),
        ...(certDownloadToken ? { certificateDownloadToken: certDownloadToken } : {}),
        purposeTitle: donation.purposeSnapshot?.title || "",
        purposeTitleHi: donation.purposeSnapshot?.titleHi || "",
        amount: donation.amount,
        currency: donation.currency,
        donationStatus: donation.donationStatus,
        paymentStatus: donation.paymentStatus,
        razorpayOrderId: donation.razorpayOrderId || null,
        paymentReference: donation.paymentReference || null,
        verifiedAt: donation.verifiedAt || null,
      },
    });
  } catch (error) {
    console.error("Get public donation status error:", error.message);
    return res.status(500).json({ success: false, error: "Failed to check donation status" });
  }
}

/**
 * Shared donation webhook processor (used by /api/donations/webhook/razorpay
 * and optionally delegated if a donation event reaches the legacy webhook).
 */
export async function processDonationWebhookEvent({ event, eventId = "", payload = {}, req = null }) {
  const paymentEntity = payload?.payment?.entity || null;
  const orderEntity = payload?.order?.entity || null;
  const refundEntity = payload?.refund?.entity || null;

  const orderId = orderEntity?.id || paymentEntity?.order_id || "";
  const paymentId = refundEntity?.payment_id || paymentEntity?.id || "";

  let paymentRecord = null;
  if (orderId) {
    paymentRecord = await DonationPayment.findOne({ razorpayOrderId: orderId });
  }
  if (!paymentRecord && paymentId) {
    paymentRecord = await DonationPayment.findOne({ razorpayPaymentId: paymentId });
  }

  if (!paymentRecord) {
    return { matched: false, reason: "No matching donation payment record" };
  }

  const donation = await Donation.findById(paymentRecord.donationId);
  if (!donation) {
    return { matched: false, reason: "Donation parent record missing" };
  }

  const dedupeKey = eventId
    ? `${event}:${eventId}`
    : `${event}:${paymentId || orderId}:${paymentEntity?.status || orderEntity?.status || refundEntity?.id || "na"}`;

  if (paymentRecord.processedWebhookEvents?.includes(dedupeKey)) {
    return { matched: true, duplicate: true, donationId: donation._id };
  }

  switch (event) {
    case "payment.captured":
    case "order.paid": {
      const entityAmount = paymentEntity ? Number(paymentEntity.amount) : Number(orderEntity?.amount_paid || orderEntity?.amount);
      const entityCurrency = String(paymentEntity?.currency || orderEntity?.currency || "").toUpperCase();

      if (entityAmount !== Number(paymentRecord.amountInPaise) || entityCurrency !== donation.currency) {
        await DonationPayment.updateOne(
          { _id: paymentRecord._id },
          {
            $set: {
              webhookVerificationStatus: "failed",
              failureReason: "Webhook payment amount or currency mismatch",
            },
            $addToSet: { processedWebhookEvents: dedupeKey },
          }
        );
        await writeAuditLog({
          action: "WEBHOOK_AMOUNT_MISMATCH",
          entityType: "DonationPayment",
          entityId: paymentRecord._id,
          req,
          details: { expectedPaise: paymentRecord.amountInPaise, receivedPaise: entityAmount, entityCurrency },
        });
        return { matched: true, mismatch: true };
      }

      if (paymentId) {
        const dup = await Donation.findOne({
          razorpayPaymentId: paymentId,
          _id: { $ne: donation._id },
        }).lean();
        if (dup) {
          await writeAuditLog({
            action: "WEBHOOK_DUPLICATE_PAYMENT_BLOCKED",
            entityType: "DonationPayment",
            entityId: paymentRecord._id,
            req,
            details: { paymentId },
          });
          return { matched: true, conflict: true };
        }
      }

      await reconcilePaidDonation({
        donationId: donation._id,
        orderId: paymentRecord.razorpayOrderId,
        paymentId: paymentId || paymentRecord.razorpayPaymentId,
        paymentMethod: paymentEntity?.method || "",
        source: "webhook",
        webhookVerified: true,
      });

      await DonationPayment.updateOne(
        { _id: paymentRecord._id },
        { $addToSet: { processedWebhookEvents: dedupeKey } }
      );

      await writeAuditLog({
        action: "WEBHOOK_PAYMENT_VERIFIED",
        entityType: "Donation",
        entityId: donation._id,
        req,
        details: { event, donationReference: donation.donationReference, method: paymentEntity?.method || "" },
      });
      return { matched: true, status: "paid", donationId: donation._id };
    }

    case "payment.failed": {
      const reason = paymentEntity?.error_description || paymentEntity?.error_reason || "Payment failed at gateway";
      await Donation.updateOne(
        { _id: donation._id, paymentStatus: { $in: ["created", "pending"] } },
        { $set: { paymentStatus: "failed", donationStatus: "failed", ...(paymentId ? { razorpayPaymentId: paymentId } : {}) } }
      );
      await DonationPayment.updateOne(
        { _id: paymentRecord._id },
        {
          $set: {
            webhookVerificationStatus: "verified",
            ...(paymentRecord.paymentStatus !== "paid" ? { paymentStatus: "failed", failureReason: reason } : {}),
          },
          $addToSet: { processedWebhookEvents: dedupeKey },
        }
      );
      await writeAuditLog({
        action: "WEBHOOK_PAYMENT_FAILED",
        entityType: "Donation",
        entityId: donation._id,
        req,
        details: { event, reason },
      });
      return { matched: true, status: "failed" };
    }

    case "refund.processed": {
      await Donation.updateOne(
        { _id: donation._id },
        { $set: { paymentStatus: "refunded", donationStatus: "exception_refunded" } }
      );
      await DonationPayment.updateOne(
        { _id: paymentRecord._id },
        {
          $set: {
            paymentStatus: "refunded",
            webhookVerificationStatus: "verified",
          },
          $addToSet: { processedWebhookEvents: dedupeKey },
        }
      );
      await writeAuditLog({
        action: "WEBHOOK_REFUND_PROCESSED",
        entityType: "Donation",
        entityId: donation._id,
        req,
        details: { event, refundId: refundEntity?.id || "" },
      });
      return { matched: true, status: "refunded" };
    }

    default: {
      await DonationPayment.updateOne(
        { _id: paymentRecord._id },
        { $addToSet: { processedWebhookEvents: dedupeKey } }
      );
      return { matched: true, status: "ignored_event", event };
    }
  }
}

/**
 * POST /api/donations/webhook/razorpay
 * Dedicated Razorpay webhook endpoint verifying raw request body HMAC-SHA256 signature.
 */
export async function handleDonationWebhook(req, res) {
  try {
    const signature = req.headers["x-razorpay-signature"];
    const secret = await getWebhookSecret();

    if (!secret) {
      await writeAuditLog({
        action: "WEBHOOK_SECRET_MISSING",
        entityType: "System",
        req,
        details: { message: "Webhook secret not configured" },
      });
      return res.status(503).json({
        success: false,
        error: "Webhook secret is not configured on the server",
      });
    }

    if (!signature || !req.rawBody) {
      await writeAuditLog({
        action: "WEBHOOK_INVALID_SIGNATURE",
        entityType: "System",
        req,
        details: { reason: "Missing signature header or raw body" },
      });
      return res.status(400).json({ success: false, error: "Invalid webhook signature" });
    }

    const expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(req.rawBody)
      .digest("hex");

    if (!timingSafeHexCompare(expectedSignature, String(signature))) {
      await writeAuditLog({
        action: "WEBHOOK_INVALID_SIGNATURE",
        entityType: "System",
        req,
        details: { reason: "Signature mismatch" },
      });
      return res.status(400).json({ success: false, error: "Invalid webhook signature" });
    }

    const { event, payload } = req.body || {};
    const eventId = req.headers["x-razorpay-event-id"] || "";

    const result = await processDonationWebhookEvent({ event, eventId, payload, req });
    return res.status(200).json({ status: "ok", ...result });
  } catch (error) {
    console.error("Donation webhook error:", error.message);
    return res.status(500).json({ success: false, error: "Webhook processing failed" });
  }
}

/* ============================================================================
 * ADMIN DONATION MANAGEMENT ENDPOINTS (RBAC Protected)
 * ==========================================================================*/

/**
 * GET /api/donations/admin/overview
 */
export async function getAdminDonationOverview(req, res) {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfYear = new Date(now.getFullYear(), 0, 1);

    const [
      paidSummary,
      monthlySummary,
      yearlySummary,
      pendingCount,
      failedCount,
      allPurposes,
      recentDonations,
      appPaidSummary,
      appPendingCount,
      appFailedCount,
    ] = await Promise.all([
      Donation.aggregate([
        { $match: { paymentStatus: "paid" } },
        {
          $group: {
            _id: null,
            totalAmount: { $sum: "$amount" },
            successfulCount: { $sum: 1 },
            uniqueEmails: { $addToSet: "$donorEmail" },
          },
        },
      ]),
      Donation.aggregate([
        { $match: { paymentStatus: "paid", createdAt: { $gte: startOfMonth } } },
        { $group: { _id: null, totalAmount: { $sum: "$amount" }, count: { $sum: 1 } } },
      ]),
      Donation.aggregate([
        { $match: { paymentStatus: "paid", createdAt: { $gte: startOfYear } } },
        { $group: { _id: null, totalAmount: { $sum: "$amount" }, count: { $sum: 1 } } },
      ]),
      Donation.countDocuments({ paymentStatus: { $in: ["created", "pending"] } }),
      Donation.countDocuments({ paymentStatus: { $in: ["failed", "cancelled"] } }),
      DonationPurpose.find({ status: "active", isArchived: { $ne: true } }).lean(),
      Donation.find()
        .select("donationReference donorName amount paymentStatus donationStatus purposeSnapshot createdAt")
        .sort({ createdAt: -1 })
        .limit(8)
        .lean(),
      Application.aggregate([
        { $match: { paymentStatus: "paid", amount: { $gt: 0 } } },
        {
          $group: {
            _id: null,
            totalAmount: { $sum: "$amount" },
            successfulCount: { $sum: 1 },
          },
        },
      ]),
      Application.countDocuments({ paymentStatus: "pending" }),
      Application.countDocuments({ paymentStatus: "failed" }),
    ]);

    const activePurposesCount = allPurposes.filter((p) => isPurposeCurrentlyActive(p, now)).length;
    const paid = paidSummary[0] || { totalAmount: 0, successfulCount: 0, uniqueEmails: [] };
    const appPaid = appPaidSummary[0] || { totalAmount: 0, successfulCount: 0 };

    const totalNormalDonationAmount = paid.totalAmount || 0;
    const totalApplicationPaymentAmount = appPaid.totalAmount || 0;
    const combinedAcknowledgedAmount = totalNormalDonationAmount + totalApplicationPaymentAmount;
    const totalSuccessfulPayments = (paid.successfulCount || 0) + (appPaid.successfulCount || 0);

    return res.json({
      success: true,
      data: {
        totalVerifiedAmount: totalNormalDonationAmount,
        totalUniqueDonors: paid.uniqueEmails ? paid.uniqueEmails.length : 0,
        totalSuccessfulDonations: paid.successfulCount || 0,
        pendingPayments: pendingCount,
        failedPayments: failedCount,
        activePurposesCount,
        monthlyCollection: monthlySummary[0]?.totalAmount || 0,
        monthlyCount: monthlySummary[0]?.count || 0,
        yearlyCollection: yearlySummary[0]?.totalAmount || 0,
        yearlyCount: yearlySummary[0]?.count || 0,
        recentDonations,
        // Consolidated internal accounting breakdown
        totalNormalDonationAmount,
        totalApplicationPaymentAmount,
        combinedAcknowledgedAmount,
        totalSuccessfulPayments,
        applicationSuccessfulCount: appPaid.successfulCount || 0,
        applicationPendingCount: appPendingCount || 0,
        applicationFailedCount: appFailedCount || 0,
      },
    });
  } catch (error) {
    console.error("Admin donation overview error:", error.message);
    return res.status(500).json({ success: false, error: "Failed to load donation overview" });
  }
}

/**
 * GET /api/donations/admin/analytics
 */
export async function getAdminDonationAnalytics(req, res) {
  try {
    const year = parseInt(req.query.year, 10) || new Date().getFullYear();
    const days = Math.min(90, Math.max(7, parseInt(req.query.days, 10) || 30));

    const yearStart = new Date(year, 0, 1);
    const yearEnd = new Date(year + 1, 0, 1);
    const dateStart = new Date();
    dateStart.setDate(dateStart.getDate() - days);
    dateStart.setHours(0, 0, 0, 0);

    const [purposeStats, monthlyStats, dailyStats, statusDistribution] = await Promise.all([
      Donation.aggregate([
        { $match: { paymentStatus: "paid" } },
        {
          $group: {
            _id: "$purposeId",
            purposeTitle: { $first: "$purposeSnapshot.title" },
            totalAmount: { $sum: "$amount" },
            donationCount: { $sum: 1 },
            uniqueDonorsSet: { $addToSet: "$donorEmail" },
          },
        },
        {
          $project: {
            _id: 1,
            purposeTitle: 1,
            totalAmount: 1,
            donationCount: 1,
            donorCount: { $size: "$uniqueDonorsSet" },
          },
        },
        { $sort: { totalAmount: -1 } },
      ]),
      Donation.aggregate([
        {
          $match: {
            paymentStatus: "paid",
            createdAt: { $gte: yearStart, $lt: yearEnd },
          },
        },
        {
          $group: {
            _id: { $month: "$createdAt" },
            totalAmount: { $sum: "$amount" },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      Donation.aggregate([
        {
          $match: {
            paymentStatus: "paid",
            createdAt: { $gte: dateStart },
          },
        },
        {
          $group: {
            _id: {
              $dateToString: { format: "%Y-%m-%d", date: "$createdAt", timezone: "Asia/Kolkata" },
            },
            totalAmount: { $sum: "$amount" },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      DonationPayment.aggregate([
        {
          $group: {
            _id: "$paymentStatus",
            count: { $sum: 1 },
            totalAmount: { $sum: "$amount" },
          },
        },
      ]),
    ]);

    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const monthlyMap = new Map(monthlyStats.map((m) => [m._id, m]));
    const monthlySeries = monthNames.map((name, idx) => {
      const m = monthlyMap.get(idx + 1);
      return {
        month: name,
        monthNumber: idx + 1,
        amount: m?.totalAmount || 0,
        count: m?.count || 0,
      };
    });

    const statusCounts = { successful: 0, pending: 0, failed: 0, refunded: 0 };
    statusDistribution.forEach((row) => {
      if (row._id === "paid") statusCounts.successful += row.count;
      else if (row._id === "created" || row._id === "pending") statusCounts.pending += row.count;
      else if (row._id === "failed" || row._id === "cancelled") statusCounts.failed += row.count;
      else if (row._id === "refunded") statusCounts.refunded += row.count;
    });

    return res.json({
      success: true,
      data: {
        year,
        purposeBreakdown: purposeStats,
        monthlyCollection: monthlySeries,
        dailyCollection: dailyStats.map((d) => ({ date: d._id, amount: d.totalAmount, count: d.count })),
        transactionDistribution: [
          { name: "Successful", key: "successful", value: statusCounts.successful, color: "#15803D" },
          { name: "Pending", key: "pending", value: statusCounts.pending, color: "#CA8A04" },
          { name: "Failed", key: "failed", value: statusCounts.failed, color: "#DC2626" },
          ...(statusCounts.refunded > 0
            ? [{ name: "Refunded (Exception)", key: "refunded", value: statusCounts.refunded, color: "#64748B" }]
            : []),
        ],
      },
    });
  } catch (error) {
    console.error("Admin donation analytics error:", error.message);
    return res.status(500).json({ success: false, error: "Failed to load donation analytics" });
  }
}

/**
 * POST /api/donations/admin/purposes/upload-image
 */
export async function uploadPurposeImage(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: "No image file provided" });
    }

    const allowedMimes = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"];
    if (!allowedMimes.includes(req.file.mimetype)) {
      return res.status(400).json({ success: false, error: "Unsupported image MIME type" });
    }

    if (!validateImageMagicBytes(req.file.buffer, req.file.mimetype)) {
      return res.status(400).json({
        success: false,
        error: "Invalid image file content",
        message: "Uploaded file header does not match its declared image format",
      });
    }

    const extMap = {
      "image/jpeg": ".jpg",
      "image/jpg": ".jpg",
      "image/png": ".png",
      "image/webp": ".webp",
      "image/gif": ".gif",
    };
    const ext = extMap[req.file.mimetype] || ".png";
    const filename = `purpose_${Date.now()}_${crypto.randomBytes(6).toString("hex")}${ext}`;
    const targetPath = path.join(PURPOSE_UPLOAD_DIR, filename);

    fs.writeFileSync(targetPath, req.file.buffer);

    const protocol = req.protocol || "http";
    const host = req.get("host") || `localhost:${process.env.PORT || 3006}`;
    const url = `${protocol}://${host}/api/files/donations/purposes/${filename}`;

    await writeAuditLog({
      action: "PURPOSE_IMAGE_UPLOADED",
      entityType: "DonationPurpose",
      entityId: filename,
      req,
      details: { mimetype: req.file.mimetype, size: req.file.size },
    });

    return res.json({
      success: true,
      data: {
        filename,
        relativePath: `/api/files/donations/purposes/${filename}`,
        url,
      },
    });
  } catch (error) {
    console.error("Upload purpose image error:", error.message);
    return res.status(500).json({ success: false, error: "Failed to upload purpose image" });
  }
}

/**
 * GET /api/donations/admin/purposes
 */
export async function getAdminPurposes(req, res) {
  try {
    const [purposes, stats] = await Promise.all([
      DonationPurpose.find({ isArchived: { $ne: true } }).sort({ createdAt: -1 }).lean(),
      Donation.aggregate([
        { $match: { paymentStatus: "paid" } },
        {
          $group: {
            _id: "$purposeId",
            totalAmount: { $sum: "$amount" },
            donationCount: { $sum: 1 },
            uniqueDonors: { $addToSet: "$donorEmail" },
          },
        },
      ]),
    ]);

    const statsMap = new Map(
      stats.map((s) => [
        String(s._id),
        {
          totalAmount: s.totalAmount,
          donationCount: s.donationCount,
          donorCount: s.uniqueDonors?.length || 0,
        },
      ])
    );

    const now = new Date();
    const enriched = purposes.map((p) => {
      const s = statsMap.get(String(p._id)) || { totalAmount: 0, donationCount: 0, donorCount: 0 };
      const end = getEndOfDay(p.endDate);
      const isExpired = end < now;
      const isUpcoming = getStartOfDay(p.startDate) > now;
      return {
        ...p,
        stats: s,
        isExpired,
        isUpcoming,
        isCurrentlyAccepting: isPurposeCurrentlyActive(p, now),
      };
    });

    return res.json({ success: true, data: { purposes: enriched } });
  } catch (error) {
    console.error("Admin get purposes error:", error.message);
    return res.status(500).json({ success: false, error: "Failed to fetch donation purposes" });
  }
}

/**
 * POST /api/donations/admin/purposes
 */
export async function createAdminPurpose(req, res) {
  try {
    const {
      title,
      titleHi,
      description,
      descriptionHi,
      image,
      startDate,
      endDate,
      status,
      minAmount,
      maxAmount,
    } = req.body || {};

    const cleanTitle = typeof title === "string" ? title.trim() : "";
    const cleanDesc = typeof description === "string" ? description.trim() : "";

    if (!cleanTitle) {
      return res.status(400).json({ success: false, error: "Purpose title is required" });
    }
    if (!cleanDesc) {
      return res.status(400).json({ success: false, error: "Purpose description is required" });
    }

    const parsedStart = new Date(startDate);
    const parsedEnd = new Date(endDate);
    if (isNaN(parsedStart.getTime()) || isNaN(parsedEnd.getTime())) {
      return res.status(400).json({ success: false, error: "Valid startDate and endDate are required" });
    }
    if (getStartOfDay(parsedEnd) < getStartOfDay(parsedStart)) {
      return res.status(400).json({ success: false, error: "End date cannot precede start date" });
    }

    const minAmt = minAmount !== undefined ? Math.max(DONATION_MIN_AMOUNT, Number(minAmount)) : DONATION_MIN_AMOUNT;
    const maxAmt = maxAmount !== undefined ? Math.min(DONATION_MAX_AMOUNT, Number(maxAmount)) : DONATION_MAX_AMOUNT;
    if (isNaN(minAmt) || isNaN(maxAmt) || maxAmt < minAmt) {
      return res.status(400).json({ success: false, error: "Invalid min/max amount configuration" });
    }

    const purpose = await DonationPurpose.create({
      title: cleanTitle,
      titleHi: typeof titleHi === "string" ? titleHi.trim() : "",
      description: cleanDesc,
      descriptionHi: typeof descriptionHi === "string" ? descriptionHi.trim() : "",
      image: typeof image === "string" ? image.trim() : "",
      startDate: getStartOfDay(parsedStart),
      endDate: getEndOfDay(parsedEnd),
      status: status === "inactive" ? "inactive" : "active",
      minAmount: minAmt,
      maxAmount: maxAmt,
      createdBy: req.user.id,
      updatedBy: req.user.id,
    });

    await writeAuditLog({
      action: "PURPOSE_CREATED",
      entityType: "DonationPurpose",
      entityId: purpose._id,
      req,
      details: { title: purpose.title, status: purpose.status },
    });

    return res.status(201).json({ success: true, data: { purpose } });
  } catch (error) {
    console.error("Create purpose error:", error.message);
    return res.status(500).json({ success: false, error: error.message || "Failed to create purpose" });
  }
}

/**
 * PUT /api/donations/admin/purposes/:id
 * Updates purpose metadata while leaving historical Donation.purposeSnapshot untouched.
 */
export async function updateAdminPurpose(req, res) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, error: "Invalid purpose ID" });
    }

    const purpose = await DonationPurpose.findById(id);
    if (!purpose) {
      return res.status(404).json({ success: false, error: "Donation purpose not found" });
    }

    const {
      title,
      titleHi,
      description,
      descriptionHi,
      image,
      startDate,
      endDate,
      status,
      minAmount,
      maxAmount,
    } = req.body || {};

    if (title !== undefined) {
      const cleanTitle = String(title).trim();
      if (!cleanTitle) return res.status(400).json({ success: false, error: "Title cannot be empty" });
      purpose.title = cleanTitle;
    }
    if (titleHi !== undefined) purpose.titleHi = String(titleHi).trim();
    if (description !== undefined) {
      const cleanDesc = String(description).trim();
      if (!cleanDesc) return res.status(400).json({ success: false, error: "Description cannot be empty" });
      purpose.description = cleanDesc;
    }
    if (descriptionHi !== undefined) purpose.descriptionHi = String(descriptionHi).trim();
    if (image !== undefined) purpose.image = String(image).trim();

    const nextStart = startDate !== undefined ? new Date(startDate) : purpose.startDate;
    const nextEnd = endDate !== undefined ? new Date(endDate) : purpose.endDate;
    if (isNaN(nextStart.getTime()) || isNaN(nextEnd.getTime())) {
      return res.status(400).json({ success: false, error: "Invalid start or end date" });
    }
    if (getStartOfDay(nextEnd) < getStartOfDay(nextStart)) {
      return res.status(400).json({ success: false, error: "End date cannot precede start date" });
    }
    purpose.startDate = startDate !== undefined ? getStartOfDay(nextStart) : purpose.startDate;
    purpose.endDate = endDate !== undefined ? getEndOfDay(nextEnd) : purpose.endDate;

    if (status === "active" || status === "inactive") purpose.status = status;
    if (minAmount !== undefined) purpose.minAmount = Math.max(DONATION_MIN_AMOUNT, Number(minAmount));
    if (maxAmount !== undefined) purpose.maxAmount = Math.min(DONATION_MAX_AMOUNT, Number(maxAmount));
    if (purpose.maxAmount < purpose.minAmount) {
      return res.status(400).json({ success: false, error: "Maximum amount cannot be less than minimum amount" });
    }

    purpose.updatedBy = req.user.id;
    await purpose.save();

    await writeAuditLog({
      action: "PURPOSE_UPDATED",
      entityType: "DonationPurpose",
      entityId: purpose._id,
      req,
      details: { title: purpose.title, status: purpose.status },
    });

    return res.json({ success: true, data: { purpose } });
  } catch (error) {
    console.error("Update purpose error:", error.message);
    return res.status(500).json({ success: false, error: error.message || "Failed to update purpose" });
  }
}

/**
 * PATCH /api/donations/admin/purposes/:id/status
 */
export async function toggleAdminPurposeStatus(req, res) {
  try {
    const { id } = req.params;
    const { status } = req.body || {};

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, error: "Invalid purpose ID" });
    }
    if (status !== "active" && status !== "inactive") {
      return res.status(400).json({ success: false, error: "Status must be 'active' or 'inactive'" });
    }

    const purpose = await DonationPurpose.findByIdAndUpdate(
      id,
      { $set: { status, updatedBy: req.user.id } },
      { new: true }
    );

    if (!purpose) {
      return res.status(404).json({ success: false, error: "Purpose not found" });
    }

    await writeAuditLog({
      action: "PURPOSE_STATUS_CHANGED",
      entityType: "DonationPurpose",
      entityId: purpose._id,
      req,
      details: { status },
    });

    return res.json({ success: true, data: { purpose } });
  } catch (error) {
    console.error("Toggle purpose status error:", error.message);
    return res.status(500).json({ success: false, error: "Failed to change purpose status" });
  }
}

/**
 * DELETE /api/donations/admin/purposes/:id
 * Blocks hard deletion if linked to historical donations; deactivates/archives instead.
 */
export async function archiveOrDeleteAdminPurpose(req, res) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, error: "Invalid purpose ID" });
    }

    const linkedCount = await Donation.countDocuments({ purposeId: id });
    if (linkedCount > 0) {
      const updated = await DonationPurpose.findByIdAndUpdate(
        id,
        { $set: { status: "inactive", isArchived: true, updatedBy: req.user.id } },
        { new: true }
      );
      if (!updated) return res.status(404).json({ success: false, error: "Purpose not found" });

      await writeAuditLog({
        action: "PURPOSE_ARCHIVED",
        entityType: "DonationPurpose",
        entityId: id,
        req,
        details: { reason: "Linked to historical donations", linkedCount },
      });

      return res.json({
        success: true,
        archived: true,
        message: "Purpose has historical donations and was deactivated/archived instead of deleted.",
        data: { purpose: updated },
      });
    }

    const deleted = await DonationPurpose.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ success: false, error: "Purpose not found" });

    await writeAuditLog({
      action: "PURPOSE_DELETED",
      entityType: "DonationPurpose",
      entityId: id,
      req,
      details: { title: deleted.title },
    });

    return res.json({ success: true, archived: false, message: "Purpose deleted permanently." });
  } catch (error) {
    console.error("Delete/archive purpose error:", error.message);
    return res.status(500).json({ success: false, error: "Failed to archive/delete purpose" });
  }
}

/**
 * GET /api/donations/admin/list
 * Paginated, searchable, filtered unified payment management list
 * (NORMAL_DONATION + APPLICATION_FEE) with consolidated certificate status.
 */
export async function getAdminDonationsList(req, res) {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 15));
    const {
      search,
      purposeId,
      paymentStatus,
      sourceType = "all",
      startDate,
      endDate,
    } = req.query;

    const normalizedSource = String(sourceType || "all").toUpperCase();
    const includeDonations =
      normalizedSource === "ALL" || normalizedSource === "NORMAL_DONATION";
    const includeApplications =
      (normalizedSource === "ALL" || normalizedSource === "APPLICATION_FEE") &&
      (!purposeId || purposeId === "all");

    const dateRange = {};
    if (startDate) {
      const s = new Date(startDate);
      if (!isNaN(s.getTime())) dateRange.$gte = getStartOfDay(s);
    }
    if (endDate) {
      const e = new Date(endDate);
      if (!isNaN(e.getTime())) dateRange.$lte = getEndOfDay(e);
    }

    const searchClean = search && String(search).trim() ? String(search).trim() : "";
    const rx = searchClean ? new RegExp(escapeRegex(searchClean), "i") : null;

    let donationRows = [];
    let applicationRows = [];

    if (includeDonations) {
      const dQuery = {};
      if (paymentStatus && paymentStatus !== "all") {
        dQuery.paymentStatus = String(paymentStatus).toLowerCase();
      }
      if (purposeId && purposeId !== "all" && mongoose.Types.ObjectId.isValid(purposeId)) {
        dQuery.purposeId = purposeId;
      }
      if (Object.keys(dateRange).length > 0) dQuery.createdAt = dateRange;
      if (rx) {
        dQuery.$or = [
          { donationReference: rx },
          { donorName: rx },
          { donorEmail: rx },
          { donorPhone: rx },
          { razorpayOrderId: rx },
          { razorpayPaymentId: rx },
        ];
      }

      const donations = await Donation.find(dQuery)
        .sort({ createdAt: -1 })
        .limit(500)
        .lean();

      donationRows = donations.map((d) => ({
        ...d,
        sourceType: "NORMAL_DONATION",
        applicantName: d.donorName,
        applicantUserId: d.donorUserId ? d.donorUserId.toString() : null,
        applicationId: null,
        applicationNumber: null,
        paymentDate: d.verifiedAt || d.createdAt,
        transactionId: d.razorpayPaymentId || d.razorpayOrderId || d.donationReference,
      }));
    }

    if (includeApplications) {
      const aQuery = { amount: { $gt: 0 } };
      if (paymentStatus && paymentStatus !== "all") {
        const ps = String(paymentStatus).toLowerCase();
        if (["pending", "paid", "failed", "refunded"].includes(ps)) {
          aQuery.paymentStatus = ps;
        } else if (ps === "created") {
          aQuery.paymentStatus = "pending";
        } else {
          aQuery.paymentStatus = "__no_match__";
        }
      }
      if (Object.keys(dateRange).length > 0) aQuery.createdAt = dateRange;
      if (rx) {
        aQuery.$or = [
          { applicationNumber: rx },
          { candidateName: rx },
          { email: rx },
          { mobile: rx },
          { orderId: rx },
          { paymentId: rx },
        ];
      }

      const apps = await Application.find(aQuery)
        .populate("jobPostingId", "postTitle post")
        .sort({ createdAt: -1 })
        .limit(500)
        .lean();

      applicationRows = apps.map((app) => ({
        _id: app._id,
        sourceType: "APPLICATION_FEE",
        donationReference: app.applicationNumber || `APP-${app._id.toString().slice(-6).toUpperCase()}`,
        donorName: app.candidateName,
        donorEmail: app.email || "",
        donorPhone: app.mobile || "",
        applicantName: app.candidateName,
        applicantUserId: app.createdBy ? app.createdBy.toString() : null,
        applicationId: app._id.toString(),
        applicationNumber: app.applicationNumber || "",
        purposeSnapshot: {
          title:
            app.jobPostingId?.postTitle?.en ||
            app.jobPostingId?.post?.en ||
            app.post ||
            "Application Form Fee",
        },
        amount: Number(app.amount || 0),
        currency: "INR",
        paymentStatus: app.paymentStatus || "pending",
        donationStatus:
          app.paymentStatus === "paid"
            ? "completed"
            : app.paymentStatus === "failed"
            ? "failed"
            : "pending",
        razorpayOrderId: app.orderId || "",
        razorpayPaymentId: app.paymentId || "",
        paymentMethod: app.paymentMethod || "",
        paymentDate: app.paymentStatus === "paid" ? app.updatedAt || app.createdAt : app.createdAt,
        createdAt: app.createdAt,
        transactionId: app.paymentId || app.orderId || app.applicationNumber || "",
        isTestMode: null,
      }));
    }

    const merged = [...donationRows, ...applicationRows].sort(
      (a, b) => new Date(b.paymentDate || b.createdAt) - new Date(a.paymentDate || a.createdAt)
    );

    const totalCount = merged.length;
    const totalPages = Math.max(1, Math.ceil(totalCount / limit));
    const skip = (page - 1) * limit;
    const pageRows = merged.slice(skip, skip + limit);

    // Attach individual certificate status per record (Normal Donation or Application Fee)
    const donPageIds = pageRows
      .filter((r) => r.sourceType === "NORMAL_DONATION")
      .map((r) => r._id);
    const appPageIds = pageRows
      .filter((r) => r.sourceType === "APPLICATION_FEE")
      .map((r) => r._id);

    const certs =
      donPageIds.length > 0 || appPageIds.length > 0
        ? await DonationCertificate.find({
            status: "active",
            $or: [
              ...(donPageIds.length > 0 ? [{ donationId: { $in: donPageIds } }] : []),
              ...(appPageIds.length > 0 ? [{ applicationId: { $in: appPageIds } }] : []),
            ],
          }).lean()
        : [];

    const certByDonationId = new Map();
    const certByApplicationId = new Map();
    for (const c of certs) {
      if (c.donationId) certByDonationId.set(c.donationId.toString(), c);
      if (c.applicationId) certByApplicationId.set(c.applicationId.toString(), c);
    }

    const testCertificatesEnabled = isCertificateTestPreviewEnabled();
    const enrichedRows = pageRows.map((row) => {
      const cert =
        row.sourceType === "APPLICATION_FEE"
          ? certByApplicationId.get(row._id.toString())
          : certByDonationId.get(row._id.toString());
      const isPaid = row.paymentStatus === "paid";
      const isTestRow = cert ? Boolean(cert.isTestMode) : row.isTestMode !== false;
      const canDownload = Boolean(cert || isPaid) && (!isTestRow || testCertificatesEnabled);
      return {
        ...row,
        certificateNumber: cert?.certificateNumber || null,
        certificateStatus: cert
          ? "issued"
          : isPaid
          ? "eligible_pending_sync"
          : "not_eligible",
        canDownloadCertificate: canDownload,
      };
    });

    return res.json({
      success: true,
      data: {
        donations: enrichedRows,
        pagination: {
          totalCount,
          totalPages,
          currentPage: page,
          limit,
        },
      },
    });
  } catch (error) {
    console.error("Admin donations list error:", error.message);
    return res.status(500).json({ success: false, error: "Failed to fetch donations list" });
  }
}

/**
 * GET /api/donations/admin/transactions
 */
export async function getAdminDonationTransactions(req, res) {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 15));
    const { search, paymentStatus, purposeId, startDate, endDate } = req.query;

    const donationFilter = {};
    if (purposeId && purposeId !== "all" && mongoose.Types.ObjectId.isValid(purposeId)) {
      donationFilter.purposeId = new mongoose.Types.ObjectId(purposeId);
    }

    const matchStage = {};
    if (paymentStatus && paymentStatus !== "all") {
      matchStage.paymentStatus = String(paymentStatus).toLowerCase();
    }
    if (startDate || endDate) {
      matchStage.createdAt = {};
      if (startDate) {
        const s = new Date(startDate);
        if (!isNaN(s.getTime())) matchStage.createdAt.$gte = getStartOfDay(s);
      }
      if (endDate) {
        const e = new Date(endDate);
        if (!isNaN(e.getTime())) matchStage.createdAt.$lte = getEndOfDay(e);
      }
      if (Object.keys(matchStage.createdAt).length === 0) delete matchStage.createdAt;
    }

    const pipeline = [
      { $match: matchStage },
      {
        $lookup: {
          from: "donations",
          localField: "donationId",
          foreignField: "_id",
          as: "donation",
        },
      },
      { $unwind: "$donation" },
    ];

    if (donationFilter.purposeId) {
      pipeline.push({ $match: { "donation.purposeId": donationFilter.purposeId } });
    }

    if (search && String(search).trim()) {
      const rx = new RegExp(escapeRegex(String(search).trim()), "i");
      pipeline.push({
        $match: {
          $or: [
            { razorpayOrderId: rx },
            { razorpayPaymentId: rx },
            { "donation.donationReference": rx },
            { "donation.donorName": rx },
            { "donation.donorEmail": rx },
            { "donation.donorPhone": rx },
          ],
        },
      });
    }

    pipeline.push({ $sort: { createdAt: -1 } });

    const countPipeline = [...pipeline, { $count: "total" }];
    const dataPipeline = [...pipeline, { $skip: (page - 1) * limit }, { $limit: limit }];

    const [countRes, rows] = await Promise.all([
      DonationPayment.aggregate(countPipeline),
      DonationPayment.aggregate(dataPipeline),
    ]);

    const totalCount = countRes[0]?.total || 0;

    return res.json({
      success: true,
      data: {
        transactions: rows,
        pagination: {
          totalCount,
          totalPages: Math.max(1, Math.ceil(totalCount / limit)),
          currentPage: page,
          limit,
        },
      },
    });
  } catch (error) {
    console.error("Admin donation transactions error:", error.message);
    return res.status(500).json({ success: false, error: "Failed to fetch donation transactions" });
  }
}

/**
 * GET /api/donations/admin/transactions/:id
 */
export async function getAdminTransactionDetail(req, res) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, error: "Invalid transaction ID" });
    }

    let transaction = await DonationPayment.findById(id).populate("donationId").lean();
    if (!transaction) {
      // Allow lookup by donationId as convenience
      const donation = await Donation.findById(id).lean();
      if (!donation) {
        return res.status(404).json({ success: false, error: "Transaction record not found" });
      }
      const relatedPayments = await DonationPayment.find({ donationId: donation._id }).sort({ createdAt: -1 }).lean();
      const auditLogs = await DonationAuditLog.find({ entityId: String(donation._id) }).sort({ createdAt: -1 }).lean();
      return res.json({
        success: true,
        data: {
          donation,
          transaction: relatedPayments[0] || null,
          allAttempts: relatedPayments,
          auditLogs,
        },
      });
    }

    const donation = transaction.donationId;
    const allAttempts = await DonationPayment.find({ donationId: donation?._id }).sort({ createdAt: -1 }).lean();
    const auditLogs = await DonationAuditLog.find({
      entityId: { $in: [String(id), String(donation?._id || "")] },
    })
      .sort({ createdAt: -1 })
      .lean();

    return res.json({
      success: true,
      data: {
        donation,
        transaction,
        allAttempts,
        auditLogs,
      },
    });
  } catch (error) {
    console.error("Admin transaction detail error:", error.message);
    return res.status(500).json({ success: false, error: "Failed to load transaction detail" });
  }
}

/**
 * POST /api/donations/admin/donations/:id/reconcile
 * Reconciles a pending donation directly with Razorpay Orders API.
 * Never allows manual overrides without Razorpay confirmation.
 */
export async function reconcileAdminDonation(req, res) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, error: "Invalid donation ID" });
    }

    const donation = await Donation.findById(id);
    if (!donation) {
      return res.status(404).json({ success: false, error: "Donation not found" });
    }

    if (donation.paymentStatus === "paid") {
      return res.json({
        success: true,
        message: "Donation is already verified and paid",
        data: { donation },
      });
    }

    if (!donation.razorpayOrderId) {
      return res.status(400).json({
        success: false,
        error: "No Razorpay Order ID recorded for this donation",
      });
    }

    const razorpay = await getRazorpayInstance();
    if (!razorpay) {
      return res.status(503).json({ success: false, error: "Razorpay gateway not configured" });
    }

    const orderPayments = await razorpay.orders.fetchPayments(donation.razorpayOrderId);
    const captured = orderPayments?.items?.find(
      (p) =>
        p.status === "captured" &&
        Number(p.amount) === Number(donation.amountInPaise) &&
        String(p.currency).toUpperCase() === donation.currency
    );

    if (captured) {
      const dup = await Donation.findOne({ razorpayPaymentId: captured.id, _id: { $ne: donation._id } }).lean();
      if (dup) {
        return res.status(409).json({ success: false, error: "Payment ID already assigned to another donation" });
      }
      const updated = await reconcilePaidDonation({
        donationId: donation._id,
        orderId: donation.razorpayOrderId,
        paymentId: captured.id,
        paymentMethod: captured.method || "",
        source: "api_reconcile",
      });

      await writeAuditLog({
        action: "ADMIN_RECONCILED_PAID",
        entityType: "Donation",
        entityId: donation._id,
        req,
        details: { paymentId: captured.id },
      });

      return res.json({
        success: true,
        message: "Payment reconciled with Razorpay and verified as paid",
        data: { donation: updated },
      });
    }

    const latestFailed = orderPayments?.items?.find((p) => p.status === "failed");
    if (latestFailed && ["created", "pending"].includes(donation.paymentStatus)) {
      donation.paymentStatus = "failed";
      donation.donationStatus = "failed";
      await donation.save();
      await DonationPayment.updateOne(
        { razorpayOrderId: donation.razorpayOrderId },
        {
          $set: {
            paymentStatus: "failed",
            failureReason: latestFailed.error_description || "Failed at Razorpay",
          },
        }
      );
    }

    return res.json({
      success: true,
      message: `No captured payment found on Razorpay yet. Current status: ${donation.paymentStatus}`,
      data: { donation },
    });
  } catch (error) {
    console.error("Reconcile donation error:", error.message);
    return res.status(500).json({ success: false, error: "Failed to reconcile with Razorpay" });
  }
}

/**
 * POST /api/donations/admin/donations/:id/exception
 * Auditable exception-handling process for legally required refunds,
 * duplicate charges, and gateway technical corrections (Phase 8).
 * Preserves full history and never erases verified records.
 */
export async function recordDonationException(req, res) {
  try {
    if (!["admin", "superadmin"].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: "Forbidden",
        message: "Only Administrators or SuperAdmins can record payment exceptions",
      });
    }

    const { id } = req.params;
    const { exceptionType, reason, gatewayReference, amountAffected, markRefunded } = req.body || {};

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, error: "Invalid donation ID" });
    }

    const validTypes = ["legal_refund", "duplicate_charge", "gateway_correction"];
    if (!validTypes.includes(exceptionType)) {
      return res.status(400).json({ success: false, error: "Invalid exception type" });
    }

    const cleanReason = typeof reason === "string" ? reason.trim() : "";
    if (cleanReason.length < 10) {
      return res.status(400).json({
        success: false,
        error: "A detailed written reason (at least 10 characters) is required for audit compliance",
      });
    }

    const donation = await Donation.findById(id);
    if (!donation) {
      return res.status(404).json({ success: false, error: "Donation not found" });
    }

    const affected = Number(amountAffected || 0);
    if (!Number.isFinite(affected) || affected < 0 || affected > donation.amount) {
      return res.status(400).json({
        success: false,
        error: "Affected amount must be between 0 and the original donation amount",
      });
    }

    donation.exceptionRecords.push({
      exceptionType,
      reason: cleanReason,
      gatewayReference: typeof gatewayReference === "string" ? gatewayReference.trim() : "",
      amountAffected: affected,
      recordedBy: req.user.id,
      recordedByEmail: req.user.email || "",
      recordedAt: new Date(),
    });

    if (markRefunded === true && donation.paymentStatus === "paid") {
      donation.paymentStatus = "refunded";
      donation.donationStatus = "exception_refunded";
      await DonationPayment.updateOne(
        { donationId: donation._id, razorpayOrderId: donation.razorpayOrderId },
        { $set: { paymentStatus: "refunded", failureReason: `Exception: ${exceptionType}` } }
      );
    }

    await donation.save();

    await writeAuditLog({
      action: "EXCEPTION_RECORDED",
      entityType: "Donation",
      entityId: donation._id,
      req,
      details: {
        exceptionType,
        amountAffected: affected,
        markRefunded: Boolean(markRefunded),
        gatewayReference: gatewayReference || "",
      },
    });

    return res.json({
      success: true,
      message: "Exception record saved to immutable audit log",
      data: { donation },
    });
  } catch (error) {
    console.error("Record donation exception error:", error.message);
    return res.status(500).json({ success: false, error: "Failed to record exception" });
  }
}

/**
 * GET /api/donations/admin/razorpay-status
 * Safe inspection endpoint returning non-secret configuration booleans.
 */
export async function getAdminRazorpayStatus(req, res) {
  try {
    const credentials = await getRazorpayCredentials();
    const webhookSecret = await getWebhookSecret();
    const keyId = await getRazorpayKeyId();

    return res.json({
      success: true,
      data: {
        isTestMode: Boolean(credentials.isTestMode),
        hasKeyId: Boolean(keyId),
        keyIdMasked: keyId ? `${keyId.slice(0, 12)}...` : "",
        hasKeySecret: Boolean(credentials.keySecret),
        hasWebhookSecret: Boolean(webhookSecret),
        configured: Boolean(keyId && credentials.keySecret),
      },
    });
  } catch (error) {
    console.error("Get razorpay status error:", error.message);
    return res.status(500).json({ success: false, error: "Failed to inspect gateway configuration" });
  }
}

/**
 * GET /api/donations/admin/audit-logs
 */
export async function getAdminAuditLogs(req, res) {
  try {
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 40));
    const logs = await DonationAuditLog.find().sort({ createdAt: -1 }).limit(limit).lean();
    return res.json({ success: true, data: { logs } });
  } catch (error) {
    console.error("Get audit logs error:", error.message);
    return res.status(500).json({ success: false, error: "Failed to load audit logs" });
  }
}

/**
 * Determine strict certificate eligibility from server-verified live payment records.
 * Unknown/legacy records without positive live-key proof are ineligible.
 */
export function evaluateDonationCertificateEligibility(donation, paymentRecord = null) {
  if (!donation) return { eligible: false, reason: "not_found" };

  if (
    donation.paymentStatus === "refunded" ||
    donation.donationStatus === "exception_refunded" ||
    (Array.isArray(donation.exceptionRecords) && donation.exceptionRecords.length > 0)
  ) {
    return { eligible: false, reason: "refund_or_exception" };
  }

  if (donation.paymentStatus !== "paid" || donation.donationStatus !== "completed" || !donation.verifiedAt) {
    return { eligible: false, reason: "unverified_or_incomplete" };
  }

  if (!paymentRecord || paymentRecord.paymentStatus !== "paid" || paymentRecord.verifiedBy === "none") {
    return { eligible: false, reason: "payment_not_verified_live" };
  }

  const isLiveDonation =
    donation.isTestMode === false &&
    donation.keyMode === "live" &&
    paymentRecord.isTestMode === false &&
    paymentRecord.keyMode === "live";

  if (!isLiveDonation && !isCertificateTestPreviewEnabled()) {
    return { eligible: false, reason: "test_or_unknown_mode" };
  }

  return { eligible: true, reason: isLiveDonation ? "eligible" : "eligible_test_mode" };
}

/**
 * Determine whether a test-mode donation is eligible for local test-preview PDF generation.
 * Strictly gated behind NODE_ENV === "development" && CERTIFICATE_TEST_PREVIEW === "true".
 */
export function evaluateTestCertificatePreviewEligibility(donation, paymentRecord = null) {
  if (!isCertificateTestPreviewEnabled()) {
    return { available: false, reason: "preview_disabled" };
  }
  if (!donation) {
    return { available: false, reason: "not_found" };
  }
  const isTestDonation = donation.isTestMode === true || donation.keyMode === "test";
  if (!isTestDonation) {
    return { available: false, reason: "live_mode_disabled" };
  }
  if (
    donation.paymentStatus === "refunded" ||
    donation.donationStatus === "exception_refunded" ||
    (Array.isArray(donation.exceptionRecords) && donation.exceptionRecords.length > 0)
  ) {
    return { available: false, reason: "refund_or_exception" };
  }
  if (
    donation.paymentStatus !== "paid" ||
    donation.donationStatus !== "completed" ||
    !donation.verifiedAt
  ) {
    return { available: false, reason: "unverified_or_incomplete" };
  }
  if (
    !paymentRecord ||
    paymentRecord.paymentStatus !== "paid" ||
    paymentRecord.verifiedBy === "none"
  ) {
    return { available: false, reason: "payment_not_verified" };
  }
  return { available: true, reason: "test_preview_eligible" };
}

/**
 * GET /api/donations/my-donations
 * Applicant-only list of donations linked to the authenticated applicant's donorUserId.
 */
export async function getMyDonations(req, res) {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const skip = (page - 1) * limit;

    const query = { donorUserId: req.user.id };
    const totalCount = await Donation.countDocuments(query);
    const totalPages = Math.max(1, Math.ceil(totalCount / limit));

    const [donations, applicationPayments, currentUser] = await Promise.all([
      Donation.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Application.find({ createdBy: req.user.id })
        .select("applicationNumber candidateName pan amount paymentStatus paymentId orderId paymentMethod jobPostingId createdAt updatedAt")
        .populate("jobPostingId", "postTitle post")
        .sort({ createdAt: -1 })
        .lean(),
      User.findById(req.user.id).select("pan").lean(),
    ]);

    const donationIds = donations.map((d) => d._id);
    const applicationIds = applicationPayments.map((a) => a._id);

    const [payments, individualCerts] = await Promise.all([
      donationIds.length > 0
        ? DonationPayment.find({ donationId: { $in: donationIds } })
            .sort({ createdAt: -1 })
            .lean()
        : Promise.resolve([]),
      donationIds.length > 0 || applicationIds.length > 0
        ? DonationCertificate.find({
            status: "active",
            $or: [
              ...(donationIds.length > 0 ? [{ donationId: { $in: donationIds } }] : []),
              ...(applicationIds.length > 0 ? [{ applicationId: { $in: applicationIds } }] : []),
            ],
          }).lean()
        : Promise.resolve([]),
    ]);

    const paymentByDonationId = new Map();
    for (const p of payments) {
      const key = p.donationId.toString();
      const existing = paymentByDonationId.get(key);
      if (!existing || (p.paymentStatus === "paid" && existing.paymentStatus !== "paid")) {
        paymentByDonationId.set(key, p);
      }
    }

    const certByDonationId = new Map();
    const certByApplicationId = new Map();
    for (const c of individualCerts) {
      if (c.donationId) certByDonationId.set(c.donationId.toString(), c);
      if (c.applicationId) certByApplicationId.set(c.applicationId.toString(), c);
    }

    const previewEnabled = isCertificateTestPreviewEnabled();

    const items = donations.map((d) => {
      const payment = paymentByDonationId.get(d._id.toString()) || null;
      const eligibility = evaluateDonationCertificateEligibility(d, payment);
      const testPreview = evaluateTestCertificatePreviewEligibility(d, payment);
      const cert = certByDonationId.get(d._id.toString()) || null;
      const hasRefundOrException =
        d.paymentStatus === "refunded" ||
        d.donationStatus === "exception_refunded" ||
        (Array.isArray(d.exceptionRecords) && d.exceptionRecords.length > 0);
      const isTestDonation = d.isTestMode !== false || d.keyMode !== "live";
      const isPaidAndVerified =
        d.paymentStatus === "paid" &&
        d.donationStatus === "completed" &&
        Boolean(d.verifiedAt) &&
        !hasRefundOrException &&
        Boolean(payment && payment.paymentStatus === "paid" && payment.verifiedBy !== "none");

      const canDownload = isPaidAndVerified && (!isTestDonation || previewEnabled);

      return {
        id: d._id,
        donationReference: d.donationReference,
        amount: d.amount,
        currency: d.currency || "INR",
        donationStatus: d.donationStatus,
        paymentStatus: d.paymentStatus,
        purposeTitle: d.purposeSnapshot?.title || "",
        purposeTitleHi: d.purposeSnapshot?.titleHi || "",
        paymentMethod: payment?.paymentMethod || "",
        razorpayPaymentId: d.razorpayPaymentId || "",
        verifiedAt: d.verifiedAt || null,
        createdAt: d.createdAt,
        isTestMode: isTestDonation,
        hasRefundOrException,
        certificateEligible: eligibility.eligible,
        testCertificatePreviewAvailable: testPreview.available,
        canDownloadCertificate: canDownload,
        certificateNumber: cert?.certificateNumber || null,
        verifyPath: cert?.certificateNumber
          ? `/verify-certificate/${encodeURIComponent(cert.certificateNumber)}`
          : null,
        certificateStatus: canDownload
          ? isTestDonation
            ? "test_preview_available"
            : "available"
          : "disabled_pending_approval",
        certificateReason: eligibility.reason,
      };
    });

    const formattedApplications = applicationPayments.map((app) => {
      const cert = certByApplicationId.get(app._id.toString()) || null;
      const effectivePan = normalizePan(app.pan || currentUser?.pan || cert?.donorPan || "");
      const hasPan = PAN_REGEX.test(effectivePan);
      const isPaidAndVerified =
        app.paymentStatus === "paid" &&
        Number(app.amount || 0) > 0 &&
        Boolean(String(app.paymentId || "").trim());
      const isTestApp = cert
        ? Boolean(cert.isTestMode)
        : String(app.paymentId || "").startsWith("pay_test_") || process.env.NODE_ENV !== "production";
      const canDownload = isPaidAndVerified && (!isTestApp || previewEnabled);

      return {
        id: app._id,
        applicationNumber: app.applicationNumber || "",
        candidateName: app.candidateName || "",
        postTitle:
          app.jobPostingId?.postTitle?.en ||
          app.jobPostingId?.post?.en ||
          "Application Form Fee",
        amount: Number(app.amount || 0),
        paymentStatus: app.paymentStatus || "pending",
        paymentMethod: app.paymentMethod || "",
        paymentId: app.paymentId || "",
        orderId: app.orderId || "",
        paymentDate: app.paymentStatus === "paid" ? app.updatedAt || app.createdAt : app.createdAt,
        createdAt: app.createdAt,
        isTestMode: isTestApp,
        hasPan,
        maskedPan: hasPan ? maskPan(effectivePan) : null,
        canDownloadCertificate: canDownload,
        certificateNumber: cert?.certificateNumber || null,
        verifyPath: cert?.certificateNumber
          ? `/verify-certificate/${encodeURIComponent(cert.certificateNumber)}`
          : null,
      };
    });

    return res.json({
      success: true,
      data: {
        donations: items,
        applicationPayments: formattedApplications,
        pagination: {
          totalCount,
          totalPages,
          currentPage: page,
          limit,
        },
      },
    });
  } catch (error) {
    console.error("Get my donations error:", error.message);
    return res.status(500).json({
      success: false,
      error: "Failed to load donations",
      message: "Unable to load your donations right now. Please try again.",
    });
  }
}

function buildPdfPayloadFromCertificate(cert) {
  return {
    applicantName: cert.recipientName,
    donorName: cert.recipientName,
    donorPan: cert.donorPan || "",
    acknowledgedAmount: cert.amount,
    amount: cert.amount,
    latestPaymentDate: cert.paymentDate,
    latestPaymentMode: cert.paymentMethod,
    latestTransactionId: cert.transactionId,
    certificateNumber: cert.certificateNumber,
    applicationFeeTotal: cert.sourceType === "APPLICATION_FEE" ? cert.amount : 0,
    isTestMode: cert.isTestMode,
  };
}

/**
 * GET /api/donations/my-donations/:id/certificate
 * Applicant-only individual certificate download for a specific NORMAL_DONATION.
 */
export async function downloadDonationCertificate(req, res) {
  try {
    res.set("Cache-Control", "private, no-store");
    const { id } = req.params;
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ success: false, error: "Donation not found" });
    }

    const donation = await Donation.findOne({ _id: id, donorUserId: req.user.id }).lean();
    if (!donation) {
      return res.status(404).json({ success: false, error: "Donation not found" });
    }

    const cert = await issueOrGetDonationCertificate(donation._id);
    if (!cert) {
      return res.status(400).json({
        success: false,
        error: "Certificate unavailable",
        message: "Certificate is only available for paid and verified donations without refunds.",
      });
    }

    if (cert.isTestMode && !isCertificateTestPreviewEnabled()) {
      return res.status(503).json({
        success: false,
        error: "Certificate download disabled",
        message: "Test-mode certificate preview is disabled.",
      });
    }

    const pdfBuffer = await generateDonationCertificatePdf(
      buildPdfPayloadFromCertificate(certWithPan),
      { isTestPreview: false }
    );

    const safeRef = String(cert.certificateNumber || donation.donationReference || "donation").replace(
      /[^A-Za-z0-9_-]/g,
      "_"
    );
    res.set("Content-Type", "application/pdf");
    res.set("Content-Disposition", `attachment; filename="${safeRef}.pdf"`);
    res.set("Cache-Control", "private, no-store");
    return res.status(200).send(pdfBuffer);
  } catch (error) {
    console.error("Download donation certificate error:", error.message);
    return res.status(500).json({
      success: false,
      error: "Failed to process certificate request",
    });
  }
}

/**
 * GET /api/donations/my-applications/:id/certificate
 * Applicant-only individual certificate download for a specific APPLICATION_FEE payment.
 */
export async function downloadApplicationCertificate(req, res) {
  try {
    res.set("Cache-Control", "private, no-store");
    const { id } = req.params;
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ success: false, error: "Application not found" });
    }

    const [application, currentUser] = await Promise.all([
      Application.findOne({ _id: id, createdBy: req.user.id }).lean(),
      User.findById(req.user.id).select("pan").lean(),
    ]);
    if (!application) {
      return res.status(404).json({ success: false, error: "Application not found" });
    }

    const cert = await issueOrGetApplicationCertificate(application._id);
    if (!cert) {
      return res.status(400).json({
        success: false,
        error: "Certificate unavailable",
        message: "Certificate is only available for paid and verified application payments.",
      });
    }

    const effectivePan = normalizePan(application.pan || currentUser?.pan || cert.donorPan || "");
    if (!PAN_REGEX.test(effectivePan)) {
      return res.status(400).json({
        success: false,
        code: "PAN_REQUIRED",
        error: "PAN_REQUIRED",
        message: "Please enter your PAN number before downloading the certificate.",
      });
    }

    const certWithPan = cert.donorPan ? cert : { ...cert, donorPan: effectivePan };

    if (cert.isTestMode && !isCertificateTestPreviewEnabled()) {
      return res.status(503).json({
        success: false,
        error: "Certificate download disabled",
        message: "Test-mode certificate preview is disabled.",
      });
    }

    const pdfBuffer = await generateDonationCertificatePdf(
      buildPdfPayloadFromCertificate(certWithPan),
      { isTestPreview: false }
    );

    const safeRef = String(cert.certificateNumber || application.applicationNumber || "certificate").replace(
      /[^A-Za-z0-9_-]/g,
      "_"
    );
    res.set("Content-Type", "application/pdf");
    res.set("Content-Disposition", `attachment; filename="${safeRef}.pdf"`);
    res.set("Cache-Control", "private, no-store");
    return res.status(200).send(pdfBuffer);
  } catch (error) {
    console.error("Download application certificate error:", error.message);
    return res.status(500).json({
      success: false,
      error: "Failed to process certificate request",
    });
  }
}

/**
 * POST /api/donations/my-applications/:id/pan
 * Applicant-only endpoint to save validated PAN for their own paid application & certificate.
 */
export async function saveMyApplicationPan(req, res) {
  try {
    const { id } = req.params;
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ success: false, error: "Application not found" });
    }

    const cleanPan = normalizePan(req.body?.pan);
    if (!PAN_REGEX.test(cleanPan)) {
      return res.status(400).json({
        success: false,
        error: "Validation failed",
        message: "Please enter a valid 10-character PAN number (e.g. ABCDE1234F).",
      });
    }

    const application = await Application.findOne({ _id: id, createdBy: req.user.id });
    if (!application) {
      return res.status(404).json({ success: false, error: "Application not found" });
    }

    if (application.paymentStatus !== "paid" || !(Number(application.amount) > 0)) {
      return res.status(400).json({
        success: false,
        error: "Payment incomplete",
        message: "PAN for certificate can only be saved for paid application payments.",
      });
    }

    application.pan = cleanPan;
    await application.save();

    await Promise.all([
      User.updateOne({ _id: req.user.id }, { $set: { pan: cleanPan } }),
      DonationCertificate.updateOne(
        { applicationId: application._id },
        { $set: { donorPan: cleanPan } }
      ),
    ]);

    return res.json({
      success: true,
      message: "PAN saved successfully.",
      data: {
        hasPan: true,
        maskedPan: maskPan(cleanPan),
      },
    });
  } catch (error) {
    console.error("Save application PAN error:", error.message);
    return res.status(500).json({
      success: false,
      error: "Failed to save PAN",
    });
  }
}

/**
 * GET /api/donations/public/:id/certificate?token=...
 * Guest donation certificate download validated by payment-bound token.
 */
export async function downloadPublicGuestDonationCertificate(req, res) {
  try {
    res.set("Cache-Control", "private, no-store");
    const { id } = req.params;
    const token = String(req.query.token || "").trim();

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ success: false, error: "Donation not found" });
    }

    const decoded = verifyGuestCertificateToken(token);
    if (!decoded || decoded.donationId !== String(id)) {
      return res.status(401).json({
        success: false,
        error: "Invalid or expired download token",
      });
    }

    const donation = await Donation.findById(id).lean();
    if (!donation) {
      return res.status(404).json({ success: false, error: "Donation not found" });
    }

    if (
      !donation.razorpayPaymentId ||
      String(donation.razorpayPaymentId) !== String(decoded.paymentId)
    ) {
      return res.status(403).json({
        success: false,
        error: "Download token does not match verified payment",
      });
    }

    const cert = await issueOrGetDonationCertificate(donation._id);
    if (!cert) {
      return res.status(400).json({
        success: false,
        error: "Certificate unavailable",
        message: "Certificate is only available for paid and verified donations.",
      });
    }

    if (cert.isTestMode && !isCertificateTestPreviewEnabled()) {
      return res.status(503).json({
        success: false,
        error: "Certificate download disabled",
        message: "Test-mode certificate preview is disabled.",
      });
    }

    const pdfBuffer = await generateDonationCertificatePdf(
      buildPdfPayloadFromCertificate(certWithPan),
      { isTestPreview: false }
    );

    const safeRef = String(cert.certificateNumber || donation.donationReference || "donation").replace(
      /[^A-Za-z0-9_-]/g,
      "_"
    );
    res.set("Content-Type", "application/pdf");
    res.set("Content-Disposition", `attachment; filename="${safeRef}.pdf"`);
    res.set("Cache-Control", "private, no-store");
    return res.status(200).send(pdfBuffer);
  } catch (error) {
    console.error("Download public guest certificate error:", error.message);
    return res.status(500).json({
      success: false,
      error: "Failed to generate certificate",
    });
  }
}

/**
 * GET /api/donations/admin/certificate/:sourceType/:id/download
 * Admin-only individual certificate download for either NORMAL_DONATION or APPLICATION_FEE.
 */
export async function downloadAdminIndividualCertificate(req, res) {
  try {
    res.set("Cache-Control", "private, no-store");
    const sourceType = String(req.params.sourceType || "").toUpperCase();
    const { id } = req.params;

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, error: "Invalid record ID" });
    }

    let cert = null;
    if (sourceType === "NORMAL_DONATION") {
      cert = await issueOrGetDonationCertificate(id);
    } else if (sourceType === "APPLICATION_FEE") {
      cert = await issueOrGetApplicationCertificate(id);
    } else {
      return res.status(400).json({ success: false, error: "Invalid sourceType" });
    }

    if (!cert) {
      return res.status(404).json({
        success: false,
        error: "Certificate unavailable",
        message: "No verified paid record found for certificate generation.",
      });
    }

    if (cert.isTestMode && !isCertificateTestPreviewEnabled()) {
      return res.status(503).json({
        success: false,
        error: "Certificate download disabled",
        message: "Test-mode certificate download is disabled.",
      });
    }

    const pdfBuffer = await generateDonationCertificatePdf(
      buildPdfPayloadFromCertificate(certWithPan),
      { isTestPreview: false }
    );

    const safeNo = String(cert.certificateNumber || "certificate").replace(/[^A-Za-z0-9_-]/g, "_");
    res.set("Content-Type", "application/pdf");
    res.set("Content-Disposition", `attachment; filename="${safeNo}.pdf"`);
    res.set("Cache-Control", "private, no-store");
    return res.status(200).send(pdfBuffer);
  } catch (error) {
    console.error("Admin download individual certificate error:", error.message);
    return res.status(500).json({
      success: false,
      error: "Failed to generate certificate",
    });
  }
}

/**
 * GET /api/donations/verify-certificate/:certificateNumber
 * Public QR verification endpoint returning ONLY safe non-PII certificate fields.
 */
export async function verifyPublicCertificate(req, res) {
  try {
    const rawNo = String(req.params.certificateNumber || "").trim().toUpperCase();
    if (!rawNo || !/^[A-Z0-9_-]{6,64}$/.test(rawNo)) {
      return res.status(404).json({
        success: false,
        verified: false,
        error: "Certificate not found",
      });
    }

    let cert = await DonationCertificate.findOne({
      certificateNumber: rawNo,
      status: "active",
    }).lean();

    let isHistoricalConsolidated = false;
    if (!cert) {
      cert = await ConsolidatedCertificate.findOne({
        certificateNumber: rawNo,
        status: "active",
      }).lean();
      isHistoricalConsolidated = Boolean(cert);
    }

    if (!cert) {
      return res.status(404).json({
        success: false,
        verified: false,
        error: "Certificate not found or revoked",
      });
    }

    const orgConfig = getCertificateOrgConfig();
    return res.json({
      success: true,
      verified: true,
      data: {
        certificateNumber: cert.certificateNumber,
        organizationName: orgConfig.organizationNameTitleCase,
        projectName: orgConfig.projectName,
        regType: orgConfig.regType,
        applicantName: isHistoricalConsolidated ? cert.applicantName : cert.recipientName,
        acknowledgedAmount: isHistoricalConsolidated ? cert.acknowledgedAmount : cert.amount,
        currency: cert.currency || "INR",
        issuedAt: cert.issuedAt,
        version: cert.version || 1,
        status: cert.status,
        isTestMode: Boolean(cert.isTestMode),
      },
    });
  } catch (error) {
    console.error("Verify public certificate error:", error.message);
    return res.status(500).json({
      success: false,
      verified: false,
      error: "Failed to verify certificate",
    });
  }
}


