import mongoose from "mongoose";

const certificateHistorySchema = new mongoose.Schema(
  {
    version: { type: Number, required: true },
    acknowledgedAmount: { type: Number, required: true, min: 0 },
    normalDonationTotal: { type: Number, default: 0, min: 0 },
    applicationFeeTotal: { type: Number, default: 0, min: 0 },
    transactionCount: { type: Number, default: 0, min: 0 },
    reason: { type: String, default: "recalculated" },
    updatedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const consolidatedCertificateSchema = new mongoose.Schema(
  {
    applicantUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    certificateNumber: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },
    applicantName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
    },
    acknowledgedAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      default: "INR",
      uppercase: true,
    },
    // Internal accounting split — NEVER exposed on applicant-facing certificate PDF or public QR verify
    normalDonationTotal: {
      type: Number,
      default: 0,
      min: 0,
    },
    applicationFeeTotal: {
      type: Number,
      default: 0,
      min: 0,
    },
    includedDonationIds: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: "Donation" }],
      default: [],
    },
    includedApplicationIds: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: "Application" }],
      default: [],
    },
    includedPaymentIds: {
      type: [String],
      default: [],
    },
    latestPaymentDate: {
      type: Date,
      default: null,
    },
    latestPaymentMode: {
      type: String,
      trim: true,
      default: "Online Payment",
    },
    latestTransactionId: {
      type: String,
      trim: true,
      default: "",
    },
    version: {
      type: Number,
      default: 1,
      min: 1,
    },
    status: {
      type: String,
      enum: ["active", "revoked"],
      default: "active",
    },
    isTestMode: {
      type: Boolean,
      default: true,
    },
    issuedAt: {
      type: Date,
      default: Date.now,
    },
    lastRegeneratedAt: {
      type: Date,
      default: Date.now,
    },
    history: {
      type: [certificateHistorySchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

// Strictly one active consolidated certificate per applicant
consolidatedCertificateSchema.index({ applicantUserId: 1 }, { unique: true });
consolidatedCertificateSchema.index({ certificateNumber: 1 }, { unique: true });
consolidatedCertificateSchema.index({ status: 1, updatedAt: -1 });

const ConsolidatedCertificate = mongoose.model(
  "ConsolidatedCertificate",
  consolidatedCertificateSchema
);

export default ConsolidatedCertificate;
