import dotenv from "dotenv";
import mongoose from "mongoose";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../.env") });

/**
 * Read-only audit script to inspect:
 * 1. Duplicate User accounts sharing the same mobile number (raw or normalized 10-digit).
 * 2. Duplicate Application records sharing (createdBy, jobPostingId).
 * 3. Duplicate Application records sharing (mobile, jobPostingId).
 * 4. Current indexes on `users` and `applications`.
 *
 * This script NEVER modifies or deletes any database records.
 *
 * Usage:
 *   node backend/scripts/auditApplicationDuplicates.js
 */
async function run() {
  const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;
  if (!mongoUri) {
    console.error("ERROR: MONGODB_URI is not set in environment.");
    process.exit(1);
  }

  await mongoose.connect(mongoUri);
  const usersCol = mongoose.connection.collection("users");
  const appsCol = mongoose.connection.collection("applications");

  const [totalUsers, totalApps, userIndexes, appIndexes] = await Promise.all([
    usersCol.countDocuments({}),
    appsCol.countDocuments({}),
    usersCol.indexes(),
    appsCol.indexes(),
  ]);

  // 1. Duplicate User.phone (normalized last 10 digits)
  const duplicateUserPhones = await usersCol
    .aggregate([
      { $match: { phone: { $type: "string", $ne: "" } } },
      {
        $addFields: {
          normalizedPhone: {
            $let: {
              vars: {
                digits: {
                  $replaceAll: {
                    input: { $trim: { input: "$phone" } },
                    find: " ",
                    replacement: "",
                  },
                },
              },
              in: {
                $cond: [
                  { $gte: [{ $strLenCP: "$$digits" }, 10] },
                  {
                    $substrCP: [
                      "$$digits",
                      { $subtract: [{ $strLenCP: "$$digits" }, 10] },
                      10,
                    ],
                  },
                  "$$digits",
                ],
              },
            },
          },
        },
      },
      {
        $group: {
          _id: "$normalizedPhone",
          count: { $sum: 1 },
          users: {
            $push: {
              _id: "$_id",
              phone: "$phone",
              role: "$role",
              email: "$email",
              createdAt: "$createdAt",
            },
          },
        },
      },
      { $match: { count: { $gt: 1 } } },
    ])
    .toArray();

  // 2. Duplicate (createdBy, jobPostingId)
  const duplicateCreatedByJob = await appsCol
    .aggregate([
      { $match: { jobPostingId: { $type: "objectId" } } },
      {
        $group: {
          _id: { createdBy: "$createdBy", jobPostingId: "$jobPostingId" },
          count: { $sum: 1 },
          applications: {
            $push: {
              _id: "$_id",
              applicationNumber: "$applicationNumber",
              mobile: "$mobile",
              status: "$status",
              paymentStatus: "$paymentStatus",
              createdAt: "$createdAt",
            },
          },
        },
      },
      { $match: { count: { $gt: 1 } } },
    ])
    .toArray();

  // 3. Duplicate (mobile, jobPostingId)
  const duplicateMobileJob = await appsCol
    .aggregate([
      { $match: { jobPostingId: { $type: "objectId" }, mobile: { $type: "string", $ne: "" } } },
      {
        $group: {
          _id: { mobile: "$mobile", jobPostingId: "$jobPostingId" },
          count: { $sum: 1 },
          applications: {
            $push: {
              _id: "$_id",
              createdBy: "$createdBy",
              applicationNumber: "$applicationNumber",
              status: "$status",
              paymentStatus: "$paymentStatus",
              createdAt: "$createdAt",
            },
          },
        },
      },
      { $match: { count: { $gt: 1 } } },
    ])
    .toArray();

  console.log("=== Read-Only Application & User Duplicate Audit ===");
  console.log("Total users:", totalUsers);
  console.log("Total applications:", totalApps);
  console.log("Duplicate User.phone groups:", duplicateUserPhones.length);
  console.log("Duplicate (createdBy, jobPostingId) groups:", duplicateCreatedByJob.length);
  console.log("Duplicate (mobile, jobPostingId) groups:", duplicateMobileJob.length);

  if (duplicateUserPhones.length > 0) {
    console.log("\nDuplicate User.phone details:", JSON.stringify(duplicateUserPhones, null, 2));
  }
  if (duplicateCreatedByJob.length > 0) {
    console.log("\nDuplicate (createdBy, jobPostingId) details:", JSON.stringify(duplicateCreatedByJob, null, 2));
  }
  if (duplicateMobileJob.length > 0) {
    console.log("\nDuplicate (mobile, jobPostingId) details:", JSON.stringify(duplicateMobileJob, null, 2));
  }

  console.log("\nCurrent `users` indexes:", JSON.stringify(userIndexes, null, 2));
  console.log("\nCurrent `applications` indexes:", JSON.stringify(appIndexes, null, 2));

  await mongoose.disconnect();
}

run().catch((err) => {
  console.error("Audit failed:", err);
  process.exit(1);
});
