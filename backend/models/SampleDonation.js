import mongoose from "mongoose";

const sampleDonationSchema = new mongoose.Schema(
  {
    sampleIndex: {
      type: Number,
      required: true,
      min: 1,
    },
    donorName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    region: {
      type: String,
      trim: true,
      default: "",
    },
    amount: {
      type: Number,
      required: true,
      min: 1,
    },
    purposeTitle: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    purposeTitleHi: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    isAnonymous: {
      type: Boolean,
      default: false,
    },
    isSample: {
      type: Boolean,
      default: true,
      immutable: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    collection: "sampledonations",
    timestamps: true,
  }
);

sampleDonationSchema.index({ sampleIndex: 1 }, { unique: true });
sampleDonationSchema.index({ isActive: 1, sampleIndex: 1 });

const SampleDonation = mongoose.model("SampleDonation", sampleDonationSchema);

export default SampleDonation;
