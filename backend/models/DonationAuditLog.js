import mongoose from "mongoose";

const donationAuditLogSchema = new mongoose.Schema(
  {
    action: {
      type: String,
      required: true,
      trim: true,
    },
    entityType: {
      type: String,
      enum: ["DonationPurpose", "Donation", "DonationPayment", "System"],
      required: true,
    },
    entityId: {
      type: String,
      default: "",
    },
    actorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    actorRole: {
      type: String,
      default: "system",
    },
    actorEmail: {
      type: String,
      default: "",
    },
    details: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    ipAddress: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

donationAuditLogSchema.index({ entityType: 1, entityId: 1, createdAt: -1 });
donationAuditLogSchema.index({ createdAt: -1 });

const DonationAuditLog = mongoose.model("DonationAuditLog", donationAuditLogSchema);

export default DonationAuditLog;

