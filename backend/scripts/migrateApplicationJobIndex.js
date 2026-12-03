import dotenv from "dotenv";
import mongoose from "mongoose";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../.env") });

const INDEX_NAME = "unique_createdBy_jobPostingId";

/**
 * Safe, reversible index migration for Application:
 * Adds partial compound unique index on `{ createdBy: 1, jobPostingId: 1 }`
 * with `partialFilterExpression: { jobPostingId: { $type: "objectId" } }`.
 *
 * This allows an applicant (`createdBy`) to apply for multiple different job postings,
 * while preventing duplicate applications for the same `(createdBy, jobPostingId)`.
 * Legacy applications with `jobPostingId: null` are excluded from the unique constraint.
 *
 * Usage:
 *   node backend/scripts/migrateApplicationJobIndex.js             # dry-run audit (default)
 *   node backend/scripts/migrateApplicationJobIndex.js --apply     # create compound unique index
 *   node backend/scripts/migrateApplicationJobIndex.js --rollback  # drop compound unique index
 */
async function run() {
  const args = new Set(process.argv.slice(2));
  const apply = args.has("--apply");
  const rollback = args.has("--rollback");

  const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;
  if (!mongoUri) {
    console.error("ERROR: MONGODB_URI is not set in environment.");
    process.exit(1);
  }

  await mongoose.connect(mongoUri);
  const col = mongoose.connection.collection("applications");

  const totalDocs = await col.countDocuments({});
  const nullJobPostingDocs = await col.countDocuments({ jobPostingId: null });
  const duplicatePairs = await col
    .aggregate([
      { $match: { jobPostingId: { $type: "objectId" } } },
      {
        $group: {
          _id: { createdBy: "$createdBy", jobPostingId: "$jobPostingId" },
          count: { $sum: 1 },
        },
      },
      { $match: { count: { $gt: 1 } } },
    ])
    .toArray();

  const indexes = await col.indexes();

  console.log("=== Application Index Migration Audit ===");
  console.log("Total applications:", totalDocs);
  console.log("Applications with jobPostingId=null:", nullJobPostingDocs);
  console.log("Duplicate (createdBy, jobPostingId) pairs:", duplicatePairs.length);
  console.log("Current indexes:", JSON.stringify(indexes, null, 2));

  if (rollback) {
    const hasIndex = indexes.some((idx) => idx.name === INDEX_NAME);
    if (hasIndex) {
      await col.dropIndex(INDEX_NAME);
      console.log(`Dropped index ${INDEX_NAME}.`);
    } else {
      console.log(`Index ${INDEX_NAME} does not exist. Nothing to drop.`);
    }
    await mongoose.disconnect();
    process.exit(0);
  }

  if (duplicatePairs.length > 0) {
    console.error(
      "ABORTING: Duplicate (createdBy, jobPostingId) records found. Run auditApplicationDuplicates.js and resolve duplicates before applying the unique index."
    );
    await mongoose.disconnect();
    process.exit(1);
  }

  if (!apply) {
    console.log("DRY-RUN COMPLETE. No indexes or documents were modified. Pass --apply to create the index.");
    await mongoose.disconnect();
    process.exit(0);
  }

  await col.createIndex(
    { createdBy: 1, jobPostingId: 1 },
    {
      unique: true,
      name: INDEX_NAME,
      partialFilterExpression: { jobPostingId: { $type: "objectId" } },
    }
  );
  console.log(`Created partial unique index ${INDEX_NAME} on { createdBy: 1, jobPostingId: 1 }.`);

  await mongoose.disconnect();
}

run().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
