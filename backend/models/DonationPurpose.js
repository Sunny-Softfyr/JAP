import mongoose from "mongoose";

const donationPurposeSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Purpose title is required"],
      trim: true,
      maxlength: [160, "Title cannot exceed 160 characters"],
    },
    titleHi: {
      type: String,
      trim: true,
      maxlength: [160, "Hindi title cannot exceed 160 characters"],
      default: "",
    },
    description: {
      type: String,
      required: [true, "Purpose description is required"],
      trim: true,
      maxlength: [2000, "Description cannot exceed 2000 characters"],
    },
    descriptionHi: {
      type: String,
      trim: true,
      maxlength: [2000, "Hindi description cannot exceed 2000 characters"],
      default: "",
    },
    image: {
      type: String,
      trim: true,
      default: "",
    },
    startDate: {
      type: Date,
      required: [true, "Start date is required"],
    },
    endDate: {
      type: Date,
      required: [true, "End date is required"],
      validate: {
        validator: function (val) {
          if (!this.startDate || !val) return true;
          return new Date(val) >= new Date(this.startDate);
        },
        message: "End date cannot precede start date",
      },
    },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
    isArchived: {
      type: Boolean,
      default: false,
    },
    minAmount: {
      type: Number,
      default: 10,
      min: [1, "Minimum amount must be at least ₹1"],
    },
    maxAmount: {
      type: Number,
      default: 500000,
      min: [10, "Maximum amount must be at least ₹10"],
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  {
    timestamps: true,
  }
);

donationPurposeSchema.index({ status: 1, isArchived: 1, startDate: 1, endDate: 1 });
donationPurposeSchema.index({ createdAt: -1 });

const DonationPurpose = mongoose.model("DonationPurpose", donationPurposeSchema);

export default DonationPurpose;

