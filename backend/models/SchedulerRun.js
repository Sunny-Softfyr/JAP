import mongoose from "mongoose";

const schedulerRunSchema = new mongoose.Schema(
  {
    runKey: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    jobName: {
      type: String,
      required: true,
      trim: true,
    },
    runDateIst: {
      type: String,
      required: true,
      trim: true,
    },
    updatedCount: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ["running", "success", "failed"],
      default: "running",
    },
    errorMessage: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

const SchedulerRun = mongoose.model("SchedulerRun", schedulerRunSchema, "scheduler_runs");

export default SchedulerRun;
