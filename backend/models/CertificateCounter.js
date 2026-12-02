import mongoose from "mongoose";

const certificateCounterSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      required: true,
      trim: true,
    },
    seq: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

const CertificateCounter = mongoose.model(
  "CertificateCounter",
  certificateCounterSchema
);

export default CertificateCounter;
