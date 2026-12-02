import crypto from "crypto";
import mongoose from "mongoose";
import Donation from "../models/Donation.js";
import DonationPayment from "../models/DonationPayment.js";
import Application from "../models/Application.js";
import DonationCertificate from "../models/DonationCertificate.js";
import { getRazorpayCredentials } from "./razorpay.js";
import { generateScopedToken, verifyToken } from "./jwt.js";

export function isCertificateTestPreviewEnabled() {
  return (
    process.env.NODE_ENV === "development" &&
    process.env.CERTIFICATE_TEST_PREVIEW === "true"
  );
}

function generateIndividualCertNumber(sourceType, isTestMode = false) {
  const year = new Date().getFullYear();
  const suffix = crypto.randomBytes(4).toString("hex").toUpperCase();
  const typeCode = sourceType === "APPLICATION_FEE" ? "APP" : "DON";
  return isTestMode
    ? `TEST-JAP-${typeCode}-${year}-${suffix}`
    : `JAP-${typeCode}-${year}-${suffix}`;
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

  const existing = await DonationCertificate.findOne({ donationId: donation._id }).lean();
  if (existing) {
    return existing;
  }

  const isTestMode =
    donation.isTestMode !== false ||
    donation.keyMode !== "live" ||
    paymentRecord.isTestMode !== false ||
    paymentRecord.keyMode !== "live";

  const certNumber = generateIndividualCertNumber("NORMAL_DONATION", isTestMode);

  try {
    const created = await DonationCertificate.create({
      sourceType: "NORMAL_DONATION",
      donationId: donation._id,
      applicationId: null,
      applicantUserId: donation.donorUserId || null,
      certificateNumber: certNumber,
      recipientName: String(donation.donorName || "Valued Donor").trim(),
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
      return DonationCertificate.findOne({ donationId: donation._id }).lean();
    }
    throw err;
  }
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

  const existing = await DonationCertificate.findOne({ applicationId: app._id }).lean();
  if (existing) {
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
  const certNumber = generateIndividualCertNumber("APPLICATION_FEE", isTestMode);

  try {
    const created = await DonationCertificate.create({
      sourceType: "APPLICATION_FEE",
      donationId: null,
      applicationId: app._id,
      applicantUserId: app.createdBy || null,
      certificateNumber: certNumber,
      recipientName: String(app.candidateName || "Valued Contributor").trim(),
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
      return DonationCertificate.findOne({ applicationId: app._id }).lean();
    }
    throw err;
  }
}
