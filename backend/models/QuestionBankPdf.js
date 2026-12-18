import mongoose from "mongoose";

const questionBankPdfSchema = new mongoose.Schema(
  {
    jobPostingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "JobPosting",
      required: [true, "Job posting ID is required"],
      unique: true,
    },
    filePath: {
      type: String,
      required: [true, "Storage file path is required"],
      trim: true,
    },
    originalFilename: {
      type: String,
      required: [true, "Original filename is required"],
      trim: true,
    },
    storedFilename: {
      type: String,
      required: [true, "Stored filename is required"],
      trim: true,
    },
    fileSize: {
      type: Number,
      required: [true, "File size is required"],
      min: 1,
    },
    mimeType: {
      type: String,
      required: true,
      default: "application/pdf",
    },
    uploadedAt: {
      type: Date,
      default: Date.now,
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Uploader user ID is required"],
    },
  },
  {
    timestamps: true,
  }
);

questionBankPdfSchema.index({ uploadedAt: -1 });

const QuestionBankPdf = mongoose.model("QuestionBankPdf", questionBankPdfSchema);

export default QuestionBankPdf;
