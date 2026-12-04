import mongoose from "mongoose";
import Donation from "../models/Donation.js";
import DonationPayment from "../models/DonationPayment.js";
import DonationCertificate from "../models/DonationCertificate.js";
import User from "../models/User.js";
import { generateDonationCertificatePdf } from "../utils/donationCertificatePdf.js";
import {
  isCertificateTestPreviewEnabled,
  issueOrGetDonationCertificate,
} from "../utils/consolidatedCertificateService.js";
import { evaluateDonationCertificateEligibility } from "./donationController.js";

const SUCCESSFUL_DONATION_FILTER = {
  paymentStatus: "paid",
  donationStatus: "completed",
};

function buildDonorOwnershipQuery(user) {
  const orConditions = [];
  if (user?.id && mongoose.Types.ObjectId.isValid(user.id)) {
    orConditions.push({ donorUserId: user.id });
  }
  const cleanPhone = String(user?.phone || "").trim();
  if (/^\d{10}$/.test(cleanPhone)) {
    orConditions.push({ donorPhone: cleanPhone });
  }
  if (orConditions.length === 0) {
    // Impossible match if neither valid id nor phone is present
    return { _id: null };
  }
  return orConditions.length === 1 ? orConditions[0] : { $or: orConditions };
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

async function enrichDonationsWithCertificates(donations) {
  const donationIds = donations.map((d) => d._id);
  const [payments, certs] = await Promise.all([
    donationIds.length > 0
      ? DonationPayment.find({ donationId: { $in: donationIds } })
          .sort({ createdAt: -1 })
          .lean()
      : Promise.resolve([]),
    donationIds.length > 0
      ? DonationCertificate.find({
          status: "active",
          donationId: { $in: donationIds },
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
  for (const c of certs) {
    if (c.donationId) certByDonationId.set(c.donationId.toString(), c);
  }

  const previewEnabled = isCertificateTestPreviewEnabled();

  return donations.map((d) => {
    const payment = paymentByDonationId.get(d._id.toString()) || null;
    const eligibility = evaluateDonationCertificateEligibility(d, payment);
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
      donorName: d.donorName,
      donorEmail: d.donorEmail,
      donorPhone: d.donorPhone,
      amount: d.amount,
      currency: d.currency || "INR",
      donationStatus: d.donationStatus,
      paymentStatus: d.paymentStatus,
      purposeTitle: d.purposeSnapshot?.title || "",
      purposeTitleHi: d.purposeSnapshot?.titleHi || "",
      paymentMethod: payment?.paymentMethod || "Online Payment",
      razorpayPaymentId: d.razorpayPaymentId || "",
      paymentReference: d.paymentReference || d.razorpayPaymentId || "",
      verifiedAt: d.verifiedAt || null,
      createdAt: d.createdAt,
      isTestMode: isTestDonation,
      hasRefundOrException,
      certificateEligible: eligibility.eligible,
      canDownloadCertificate: canDownload,
      certificateNumber: cert?.certificateNumber || null,
      issuedAt: cert?.issuedAt || null,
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
}

/**
 * GET /api/donor/dashboard
 * Returns authenticated donor overview, stats, and recent successful donations.
 */
export async function getDonorDashboard(req, res) {
  try {
    const ownershipQuery = buildDonorOwnershipQuery(req.user);
    const [dbUser, successfulDonations] = await Promise.all([
      User.findById(req.user.id).select("name phone email address").lean(),
      Donation.find({
        ...ownershipQuery,
        ...SUCCESSFUL_DONATION_FILTER,
      })
        .sort({ verifiedAt: -1, createdAt: -1 })
        .lean(),
    ]);

    const enriched = await enrichDonationsWithCertificates(successfulDonations);

    const totalDonationAmount = enriched.reduce(
      (sum, item) => sum + (item.hasRefundOrException ? 0 : Number(item.amount || 0)),
      0
    );
    const totalSuccessfulDonations = enriched.filter((item) => !item.hasRefundOrException).length;
    const totalAvailableCertificates = enriched.filter((item) => item.canDownloadCertificate).length;
    const latestDonation = successfulDonations[0] || null;

    return res.json({
      success: true,
      data: {
        donor: {
          name: dbUser?.name || latestDonation?.donorName || "Donor",
          phone: dbUser?.phone || req.user.phone || "",
          email: dbUser?.email || latestDonation?.donorEmail || "",
          address: dbUser?.address || latestDonation?.permanentAddress || "",
        },
        stats: {
          totalDonationAmount,
          totalSuccessfulDonations,
          totalAvailableCertificates,
          lastDonationDate: latestDonation?.verifiedAt || latestDonation?.createdAt || null,
        },
        recentDonations: enriched.slice(0, 5),
      },
    });
  } catch (error) {
    console.error("Donor dashboard error:", error.message);
    return res.status(500).json({
      success: false,
      error: "Failed to load donor dashboard",
    });
  }
}

/**
 * GET /api/donor/donations
 * Paginated list of verified successful donations for the authenticated donor.
 */
export async function getDonorDonations(req, res) {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const skip = (page - 1) * limit;

    const query = {
      ...buildDonorOwnershipQuery(req.user),
      ...SUCCESSFUL_DONATION_FILTER,
    };

    const [totalCount, donations] = await Promise.all([
      Donation.countDocuments(query),
      Donation.find(query)
        .sort({ verifiedAt: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
    ]);

    const enriched = await enrichDonationsWithCertificates(donations);
    const totalPages = Math.max(1, Math.ceil(totalCount / limit));

    return res.json({
      success: true,
      data: {
        donations: enriched,
        pagination: {
          totalCount,
          totalPages,
          currentPage: page,
          limit,
        },
      },
    });
  } catch (error) {
    console.error("Get donor donations error:", error.message);
    return res.status(500).json({
      success: false,
      error: "Failed to load donations",
    });
  }
}

/**
 * GET /api/donor/certificates
 * Paginated list of certificates corresponding to the donor's successful donations.
 */
export async function getDonorCertificates(req, res) {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const skip = (page - 1) * limit;

    const query = {
      ...buildDonorOwnershipQuery(req.user),
      ...SUCCESSFUL_DONATION_FILTER,
    };

    const [totalCount, donations] = await Promise.all([
      Donation.countDocuments(query),
      Donation.find(query)
        .sort({ verifiedAt: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
    ]);

    const enriched = await enrichDonationsWithCertificates(donations);
    const totalPages = Math.max(1, Math.ceil(totalCount / limit));

    return res.json({
      success: true,
      data: {
        certificates: enriched,
        pagination: {
          totalCount,
          totalPages,
          currentPage: page,
          limit,
        },
      },
    });
  } catch (error) {
    console.error("Get donor certificates error:", error.message);
    return res.status(500).json({
      success: false,
      error: "Failed to load certificates",
    });
  }
}

/**
 * GET /api/donor/certificates/:donationId/download
 * Ownership-verified individual PDF certificate download for a donor's successful donation.
 */
export async function downloadDonorCertificate(req, res) {
  try {
    res.set("Cache-Control", "private, no-store");
    const { donationId } = req.params;
    if (!donationId || !mongoose.Types.ObjectId.isValid(donationId)) {
      return res.status(404).json({ success: false, error: "Donation not found" });
    }

    const donation = await Donation.findOne({
      _id: donationId,
      ...buildDonorOwnershipQuery(req.user),
    }).lean();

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
      buildPdfPayloadFromCertificate(cert),
      { isTestPreview: false }
    );

    const safeRef = String(
      cert.certificateNumber || donation.donationReference || "donation"
    ).replace(/[^A-Za-z0-9_-]/g, "_");
    res.set("Content-Type", "application/pdf");
    res.set("Content-Disposition", `attachment; filename="${safeRef}.pdf"`);
    res.set("Cache-Control", "private, no-store");
    return res.status(200).send(pdfBuffer);
  } catch (error) {
    console.error("Download donor certificate error:", error.message);
    return res.status(500).json({
      success: false,
      error: "Failed to process certificate request",
    });
  }
}

/**
 * GET /api/donor/profile
 * Returns authenticated donor profile.
 */
export async function getDonorProfile(req, res) {
  try {
    const [dbUser, latestDonation] = await Promise.all([
      User.findById(req.user.id).select("name phone email address pan createdAt").lean(),
      Donation.findOne({
        ...buildDonorOwnershipQuery(req.user),
        ...SUCCESSFUL_DONATION_FILTER,
      })
        .sort({ verifiedAt: -1, createdAt: -1 })
        .select("donorName donorEmail donorPhone permanentAddress donorPan")
        .lean(),
    ]);

    if (!dbUser) {
      return res.status(404).json({ success: false, error: "Donor profile not found" });
    }

    return res.json({
      success: true,
      data: {
        profile: {
          name: dbUser.name || latestDonation?.donorName || "",
          phone: dbUser.phone || latestDonation?.donorPhone || "",
          email: dbUser.email || latestDonation?.donorEmail || "",
          address: dbUser.address || latestDonation?.permanentAddress || "",
          pan: dbUser.pan || latestDonation?.donorPan || "",
          createdAt: dbUser.createdAt,
        },
      },
    });
  } catch (error) {
    console.error("Get donor profile error:", error.message);
    return res.status(500).json({
      success: false,
      error: "Failed to load donor profile",
    });
  }
}

/**
 * PUT /api/donor/profile
 * Allows updating name, email, and address only. Verified mobile number cannot be changed here.
 */
export async function updateDonorProfile(req, res) {
  try {
    const { name, email, address, phone } = req.body || {};

    if (phone !== undefined && String(phone).trim() !== String(req.user.phone || "").trim()) {
      return res.status(400).json({
        success: false,
        error: "Validation failed",
        message: "Verified mobile number cannot be changed without verification.",
      });
    }

    const cleanName = typeof name === "string" ? name.trim().replace(/\s+/g, " ") : "";
    const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
    const cleanAddress = typeof address === "string" ? address.trim().replace(/\s+/g, " ") : "";

    if (cleanName.length < 2 || cleanName.length > 120) {
      return res.status(400).json({
        success: false,
        error: "Validation failed",
        message: "Donor name must be between 2 and 120 characters.",
      });
    }

    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        error: "Validation failed",
        message: "Please provide a valid email address.",
      });
    }

    if (cleanAddress && (cleanAddress.length < 5 || cleanAddress.length > 500)) {
      return res.status(400).json({
        success: false,
        error: "Validation failed",
        message: "Address must be between 5 and 500 characters.",
      });
    }

    if (cleanEmail) {
      const existingEmailOwner = await User.findOne({
        email: cleanEmail,
        _id: { $ne: req.user.id },
      })
        .select("_id")
        .lean();
      if (existingEmailOwner) {
        return res.status(409).json({
          success: false,
          error: "Email already in use",
          message: "This email address is already associated with another account.",
        });
      }
    }

    const updateFields = {
      name: cleanName,
      address: cleanAddress,
      ...(cleanEmail ? { email: cleanEmail } : {}),
    };

    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      { $set: updateFields },
      { new: true, runValidators: true }
    )
      .select("name phone email address")
      .lean();

    if (!updatedUser) {
      return res.status(404).json({ success: false, error: "Donor not found" });
    }

    return res.json({
      success: true,
      message: "Profile updated successfully",
      data: {
        profile: {
          name: updatedUser.name || "",
          phone: updatedUser.phone || "",
          email: updatedUser.email || "",
          address: updatedUser.address || "",
        },
      },
    });
  } catch (error) {
    console.error("Update donor profile error:", error.message);
    return res.status(500).json({
      success: false,
      error: "Failed to update donor profile",
    });
  }
}
