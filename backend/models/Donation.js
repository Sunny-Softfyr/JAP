import mongoose from "mongoose";

const exceptionRecordSchema = new mongoose.Schema(
  {
    exceptionType: {
      type: String,
      enum: ["legal_refund", "duplicate_charge", "gateway_correction"],
      required: true,
    },
    reason: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },
    gatewayReference: {
      type: String,
      trim: true,
      default: "",
    },
    amountAffected: {
      type: Number,
      min: 0,
      default: 0,
    },
    recordedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    recordedByEmail: {
      type: String,
      default: "",
    },
    recordedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const donationSchema = new mongoose.Schema(
  {
    donationReference: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },
    donorUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    donorName: {
      type: String,
      required: [true, "Full name is required"],
      trim: true,
      minlength: [2, "Full name must be at least 2 characters"],
      maxlength: [120, "Full name cannot exceed 120 characters"],
    },
    donorEmail: {
      type: String,
      required: [true, "Email address is required"],
      trim: true,
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please provide a valid email address"],
    },
    donorPhone: {
      type: String,
      required: [true, "Phone number is required"],
      trim: true,
      match: [/^\d{10}$/, "Phone number must be exactly 10 digits"],
    },
    donorPan: {
      type: String,
      trim: true,
      uppercase: true,
      default: "",
      validate: {
        validator: (v) => !v || /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(v),
        message: "Invalid PAN format",
      },
    },
    permanentAddress: {
      type: String,
      required: [true, "Permanent address is required"],
      trim: true,
      minlength: [5, "Permanent address must be at least 5 characters"],
      maxlength: [500, "Permanent address cannot exceed 500 characters"],
    },
    purposeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "DonationPurpose",
      required: [true, "Donation purpose is required"],
    },
    purposeSnapshot: {
      title: { type: String, required: true },
      titleHi: { type: String, default: "" },
      description: { type: String, default: "" },
      descriptionHi: { type: String, default: "" },
      image: { type: String, default: "" },
      startDate: { type: Date },
      endDate: { type: Date },
    },
    amount: {
      type: Number,
      required: [true, "Donation amount is required"],
      min: [1, "Donation amount must be positive"],
    },
    amountInPaise: {
      type: Number,
      required: true,
      min: [100, "Amount in paise must be at least 100"],
    },
    currency: {
      type: String,
      default: "INR",
      uppercase: true,
    },
    donationStatus: {
      type: String,
      enum: ["initiated", "pending", "completed", "failed", "cancelled", "exception_refunded"],
      default: "initiated",
    },
    paymentStatus: {
      type: String,
      enum: ["created", "pending", "paid", "failed", "cancelled", "refunded"],
      default: "created",
    },
    paymentReference: {
      type: String,
      trim: true,
      default: "",
    },
    razorpayOrderId: {
      type: String,
      trim: true,
    },
    razorpayPaymentId: {
      type: String,
      trim: true,
    },
    policyAccepted: {
      type: Boolean,
      required: true,
      validate: {
        validator: (val) => val === true,
        message: "Donation non-refundable policy acknowledgement is required",
      },
    },
    policyAcceptedAt: {
      type: Date,
      required: true,
    },
    preferredLanguage: {
      type: String,
      enum: ["hi", "en"],
      default: "hi",
    },
    showDonorNamePublic: {
      type: Boolean,
      default: true,
    },
    showAmountPublic: {
      type: Boolean,
      default: true,
    },
    isAnonymous: {
      type: Boolean,
      default: false,
    },
    verifiedAt: {
      type: Date,
      default: null,
    },
    webhookVerifiedAt: {
      type: Date,
      default: null,
    },
    isTestMode: {
      type: Boolean,
      default: null,
    },
    keyMode: {
      type: String,
      enum: ["test", "live", "unknown"],
      default: "unknown",
    },
    exceptionRecords: {
      type: [exceptionRecordSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

donationSchema.index({ donationReference: 1 }, { unique: true });
donationSchema.index({ razorpayOrderId: 1 }, { unique: true, sparse: true });
donationSchema.index({ razorpayPaymentId: 1 }, { unique: true, sparse: true });
donationSchema.index({ paymentStatus: 1, createdAt: -1 });
donationSchema.index({ purposeId: 1, paymentStatus: 1 });
donationSchema.index({ donorEmail: 1, donorPhone: 1 });
donationSchema.index({ donorUserId: 1, createdAt: -1 });
donationSchema.index({ donorPhone: 1, paymentStatus: 1, donationStatus: 1, createdAt: -1 });

const Donation = mongoose.model("Donation", donationSchema);

export default Donation;

