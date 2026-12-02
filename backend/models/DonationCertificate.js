import mongoose from "mongoose";

const donationCertificateSchema = new mongoose.Schema(
  {
    sourceType: {
      type: String,
      enum: ["NORMAL_DONATION", "APPLICATION_FEE"],
      required: true,
    },
    donationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Donation",
      default: null,
    },
    applicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Application",
      default: null,
    },
    applicantUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    certificateNumber: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },
    recipientName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
    },
    amount: {
      type: Number,
      required: true,
      min: 1,
    },
    currency: {
      type: String,
      default: "INR",
      uppercase: true,
    },
    paymentDate: {
      type: Date,
      required: true,
    },
    paymentMethod: {
      type: String,
      trim: true,
      default: "Online Payment",
    },
    transactionId: {
      type: String,
      trim: true,
      default: "",
    },
    isTestMode: {
      type: Boolean,
      default: true,
    },
    status: {
      type: String,
      enum: ["active", "revoked"],
      default: "active",
    },
    issuedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

donationCertificateSchema.index({ certificateNumber: 1 }, { unique: true });
donationCertificateSchema.index({ donationId: 1 }, { unique: true, sparse: true });
donationCertificateSchema.index({ applicationId: 1 }, { unique: true, sparse: true });
donationCertificateSchema.index({ applicantUserId: 1, createdAt: -1 });

const DonationCertificate = mongoose.model(
  "DonationCertificate",
  donationCertificateSchema
);

export default DonationCertificate;
