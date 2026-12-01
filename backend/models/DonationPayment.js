import mongoose from "mongoose";

const donationPaymentSchema = new mongoose.Schema(
  {
    donationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Donation",
      required: true,
    },
    razorpayOrderId: {
      type: String,
      required: true,
      trim: true,
    },
    razorpayPaymentId: {
      type: String,
      trim: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    amountInPaise: {
      type: Number,
      required: true,
    },
    currency: {
      type: String,
      default: "INR",
      uppercase: true,
    },
    paymentStatus: {
      type: String,
      enum: ["created", "pending", "paid", "failed", "cancelled", "refunded"],
      default: "created",
    },
    signatureVerificationStatus: {
      type: String,
      enum: ["pending", "verified", "failed"],
      default: "pending",
    },
    webhookVerificationStatus: {
      type: String,
      enum: ["pending", "verified", "failed"],
      default: "pending",
    },
    paymentMethod: {
      type: String,
      trim: true,
      default: "",
    },
    failureReason: {
      type: String,
      trim: true,
      default: "",
    },
    processedWebhookEvents: {
      type: [String],
      default: [],
    },
    verifiedBy: {
      type: String,
      enum: ["none", "checkout_callback", "webhook", "both", "api_reconcile"],
      default: "none",
    },
    isTestMode: {
      type: Boolean,
      default: true,
    },
    keyMode: {
      type: String,
      enum: ["test", "live", "unknown"],
      default: "unknown",
    },
  },
  {
    timestamps: true,
  }
);

donationPaymentSchema.index({ razorpayOrderId: 1 }, { unique: true });
donationPaymentSchema.index({ razorpayPaymentId: 1 }, { unique: true, sparse: true });
donationPaymentSchema.index({ donationId: 1, createdAt: -1 });
donationPaymentSchema.index({ paymentStatus: 1, createdAt: -1 });

const DonationPayment = mongoose.model("DonationPayment", donationPaymentSchema);

export default DonationPayment;

