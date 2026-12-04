import crypto from "crypto";
import mongoose from "mongoose";
import Donation from "../models/Donation.js";
import DonationPayment from "../models/DonationPayment.js";
import Application from "../models/Application.js";
import DonationCertificate from "../models/DonationCertificate.js";
import CertificateCounter from "../models/CertificateCounter.js";
import User from "../models/User.js";
import { getRazorpayCredentials } from "./razorpay.js";
import { generateScopedToken, verifyToken } from "./jwt.js";

export function isCertificateTestPreviewEnabled() {
  return process.env.CERTIFICATE_TEST_PREVIEW === "true";
}

/**
 * Generates a globally unique, concurrency-safe common certificate number
 * in the format JAP-DON-YYYY-XXXXXXXX shared across both NORMAL_DONATION
 * and APPLICATION_FEE certificates.
 */
async function getNextCommonCertificateNumber() {
  const year = new Date().getFullYear();
  const counterKey = `JAP-DON-${year}`;

  const existingCounter = await CertificateCounter.findById(counterKey).lean();
  if (!existingCounter) {
    // Inspect existing sequential records for this year so we never collide
    const pattern = new RegExp(`^JAP-DON-${year}-(\\d{8})$`);
    const existingCerts = await DonationCertificate.find({
      certificateNumber: pattern,
    })
      .select("certificateNumber")
      .lean();

    let maxSeq = 0;
    for (const row of existingCerts) {
      const m = String(row.certificateNumber || "").match(pattern);
      if (m) {
        const val = parseInt(m[1], 10);
        if (Number.isFinite(val) && val > maxSeq) {
          maxSeq = val;
        }
      }
    }

    await CertificateCounter.findOneAndUpdate(
      { _id: counterKey },
      { $setOnInsert: { seq: maxSeq } },
      { upsert: true, new: true }
    ).lean();
  }

  const updated = await CertificateCounter.findOneAndUpdate(
    { _id: counterKey },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  ).lean();

  const nextSeq = Number(updated?.seq || 1);
  return `JAP-DON-${year}-${String(nextSeq).padStart(8, "0")}`;
}

export function generateGuestCertificateToken(donationId, paymentId) {
  if (!donationId || !paymentId) return null;
  return generateScopedToken(
    {
      purpose: "guest_donation_certificate",
      donationId: String(donationId),
      paymentId: String(paymentId),
    },
    "24h"
  );
}

export function verifyGuestCertificateToken(token) {
  if (!token || typeof token !== "string") return null;
  const decoded = verifyToken(token);
  if (!decoded || decoded.purpose !== "guest_donation_certificate") {
    return null;
  }
  return decoded;
}

/**
 * Issues or retrieves the individual DonationCertificate for a verified NORMAL_DONATION.
 */
export async function issueOrGetDonationCertificate(donationId) {
  if (!donationId || !mongoose.Types.ObjectId.isValid(donationId)) {
    return null;
  }

  const donation = await Donation.findById(donationId).lean();
  if (
    !donation ||
    donation.paymentStatus !== "paid" ||
    donation.donationStatus !== "completed" ||
    !donation.verifiedAt ||
    (Array.isArray(donation.exceptionRecords) && donation.exceptionRecords.length > 0)
  ) {
    return null;
  }

  const payments = await DonationPayment.find({ donationId: donation._id })
    .sort({ createdAt: -1 })
    .lean();
  const paymentRecord =
    payments.find((p) => p.paymentStatus === "paid" && p.verifiedBy !== "none") || null;

  if (!paymentRecord) {
    return null;
  }

  let resolvedPan = String(donation.donorPan || "").trim().toUpperCase();
  if (!resolvedPan && donation.donorUserId) {
    const u = await User.findById(donation.donorUserId).select("pan").lean();
    resolvedPan = String(u?.pan || "").trim().toUpperCase();
  }

  const existing = await DonationCertificate.findOne({ donationId: donation._id }).lean();
  if (existing) {
    if (!existing.donorPan && resolvedPan) {
      return DonationCertificate.findByIdAndUpdate(
        existing._id,
        { $set: { donorPan: resolvedPan } },
        { new: true }
      ).lean();
    }
    return existing;
  }

  const isTestMode =
    donation.isTestMode !== false ||
    donation.keyMode !== "live" ||
    paymentRecord.isTestMode !== false ||
    paymentRecord.keyMode !== "live";

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const certNumber = await getNextCommonCertificateNumber();
    try {
      const created = await DonationCertificate.create({
        sourceType: "NORMAL_DONATION",
        donationId: donation._id,
        applicantUserId: donation.donorUserId || undefined,
        certificateNumber: certNumber,
        recipientName: String(donation.donorName || "Valued Donor").trim(),
        donorPan: resolvedPan,
        amount: Number(donation.amount),
        currency: donation.currency || "INR",
        paymentDate: new Date(donation.verifiedAt || donation.createdAt),
        paymentMethod: paymentRecord.paymentMethod || "Online Payment",
        transactionId: String(
          donation.razorpayPaymentId || paymentRecord.razorpayPaymentId || donation.donationReference || ""
        ),
        isTestMode,
        status: "active",
        issuedAt: new Date(),
      });
      return created.toObject();
    } catch (err) {
      if (err?.code === 11000) {
        const concurrent = await DonationCertificate.findOne({ donationId: donation._id }).lean();
        if (concurrent) return concurrent;
        if (attempt < 4 && err?.keyPattern?.certificateNumber) {
          continue;
        }
      }
      throw err;
    }
  }
  return DonationCertificate.findOne({ donationId: donation._id }).lean();
}

/**
 * Issues or retrieves the individual DonationCertificate for a verified APPLICATION_FEE payment.
 */
export async function issueOrGetApplicationCertificate(applicationId) {
  if (!applicationId || !mongoose.Types.ObjectId.isValid(applicationId)) {
    return null;
  }

  const app = await Application.findById(applicationId).lean();
  if (
    !app ||
    app.paymentStatus !== "paid" ||
    !(Number(app.amount) > 0) ||
    !String(app.paymentId || "").trim()
  ) {
    return null;
  }

  let resolvedPan = String(app.pan || "").trim().toUpperCase();
  if (!resolvedPan && app.createdBy) {
    const u = await User.findById(app.createdBy).select("pan").lean();
    resolvedPan = String(u?.pan || "").trim().toUpperCase();
  }

  const existing = await DonationCertificate.findOne({ applicationId: app._id }).lean();
  if (existing) {
    if (!existing.donorPan && resolvedPan) {
      return DonationCertificate.findByIdAndUpdate(
        existing._id,
        { $set: { donorPan: resolvedPan } },
        { new: true }
      ).lean();
    }
    return existing;
  }

  let gatewayIsTest = false;
  try {
    const creds = await getRazorpayCredentials();
    gatewayIsTest = Boolean(
      creds?.isTestMode || String(creds?.keyId || "").startsWith("rzp_test_")
    );
  } catch {
    gatewayIsTest = process.env.NODE_ENV !== "production";
  }

  const gatewayId = String(app.paymentId || "").trim();
  const isTestMode = gatewayIsTest || gatewayId.startsWith("pay_test_");

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const certNumber = await getNextCommonCertificateNumber();
    try {
      const created = await DonationCertificate.create({
        sourceType: "APPLICATION_FEE",
        applicationId: app._id,
        applicantUserId: app.createdBy || undefined,
        certificateNumber: certNumber,
        recipientName: String(app.candidateName || "Valued Contributor").trim(),
        donorPan: resolvedPan,
        amount: Number(app.amount),
        currency: "INR",
        paymentDate: new Date(app.updatedAt || app.createdAt),
        paymentMethod: app.paymentMethod || "Online Payment",
        transactionId: gatewayId,
        isTestMode,
        status: "active",
        issuedAt: new Date(),
      });
      return created.toObject();
    } catch (err) {
      if (err?.code === 11000) {
        const concurrent = await DonationCertificate.findOne({ applicationId: app._id }).lean();
        if (concurrent) return concurrent;
        if (attempt < 4 && err?.keyPattern?.certificateNumber) {
          continue;
        }
      }
      throw err;
    }
  }
  return DonationCertificate.findOne({ applicationId: app._id }).lean();
}
