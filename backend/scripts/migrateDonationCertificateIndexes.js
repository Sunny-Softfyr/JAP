import dotenv from "dotenv";
import mongoose from "mongoose";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../.env") });

/**
 * Safe, reversible index migration for DonationCertificate:
 * Replaces `{ unique: true, sparse: true }` on `donationId` and `applicationId`
 * (which collided on explicit `null` values) with partial unique indexes:
 *   partialFilterExpression: { donationId: { $type: "objectId" } }
 *   partialFilterExpression: { applicationId: { $type: "objectId" } }
 *
 * Usage:
 *   node backend/scripts/migrateDonationCertificateIndexes.js           # dry-run audit (default)
 *   node backend/scripts/migrateDonationCertificateIndexes.js --apply   # apply safe migration
 *   node backend/scripts/migrateDonationCertificateIndexes.js --rollback # restore sparse unique indexes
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
  const col = mongoose.connection.collection("donationcertificates");

  const totalDocs = await col.countDocuments({});
  const nullDonationIdDocs = await col.countDocuments({ donationId: null });
  const nullApplicationIdDocs = await col.countDocuments({ applicationId: null });
  const testPrefixedCerts = await col.countDocuments({ certificateNumber: /^TEST-/i });

  const dupDonationIds = await col
    .aggregate([
      { $match: { donationId: { $type: "objectId" } } },
      { $group: { _id: "$donationId", count: { $sum: 1 } } },
      { $match: { count: { $gt: 1 } } },
    ])
    .toArray();

  const dupApplicationIds = await col
    .aggregate([
      { $match: { applicationId: { $type: "objectId" } } },
      { $group: { _id: "$applicationId", count: { $sum: 1 } } },
      { $match: { count: { $gt: 1 } } },
    ])
    .toArray();

  const indexes = await col.indexes();

  console.log("=== DonationCertificate Audit ===");
  console.log("Total records:", totalDocs);
  console.log("Records with donationId=null:", nullDonationIdDocs);
  console.log("Records with applicationId=null:", nullApplicationIdDocs);
  console.log("Historical TEST-prefixed records (preserved):", testPrefixedCerts);
  console.log("Duplicate non-null donationIds:", dupDonationIds.length);
  console.log("Duplicate non-null applicationIds:", dupApplicationIds.length);
  console.log("Current indexes:", JSON.stringify(indexes, null, 2));

  if (dupDonationIds.length > 0 || dupApplicationIds.length > 0) {
    console.error("ABORTING: Duplicate non-null donationId or applicationId records found. Resolve manually first.");
    await mongoose.disconnect();
    process.exit(1);
  }

  if (!apply && !rollback) {
    console.log("DRY-RUN COMPLETE. No indexes or documents were modified. Pass --apply to migrate indexes.");
    await mongoose.disconnect();
    process.exit(0);
  }

  if (rollback) {
    for (const name of ["donationId_1", "applicationId_1"]) {
      if (indexes.some((idx) => idx.name === name)) {
        await col.dropIndex(name);
      }
    }
    await col.createIndex({ donationId: 1 }, { unique: true, sparse: true, name: "donationId_1" });
    await col.createIndex({ applicationId: 1 }, { unique: true, sparse: true, name: "applicationId_1" });
    console.log("ROLLBACK COMPLETE: Restored sparse unique indexes.");
    await mongoose.disconnect();
    process.exit(0);
  }

  // Apply safe migration: preserve all records, replace sparse indexes with partialFilterExpression
  const donIdx = indexes.find((idx) => idx.name === "donationId_1");
  if (!donIdx || !donIdx.partialFilterExpression) {
    if (donIdx) await col.dropIndex("donationId_1");
    await col.createIndex(
      { donationId: 1 },
      {
        unique: true,
        partialFilterExpression: { donationId: { $type: "objectId" } },
        name: "donationId_1",
      }
    );
    console.log("Migrated donationId_1 to partialFilterExpression { donationId: { $type: 'objectId' } }.");
  }

  const appIdx = indexes.find((idx) => idx.name === "applicationId_1");
  if (!appIdx || !appIdx.partialFilterExpression) {
    if (appIdx) await col.dropIndex("applicationId_1");
    await col.createIndex(
      { applicationId: 1 },
      {
        unique: true,
        partialFilterExpression: { applicationId: { $type: "objectId" } },
        name: "applicationId_1",
      }
    );
    console.log("Migrated applicationId_1 to partialFilterExpression { applicationId: { $type: 'objectId' } }.");
  }

  const finalIndexes = await col.indexes();
  console.log("Final indexes:", JSON.stringify(finalIndexes, null, 2));
  await mongoose.disconnect();
  process.exit(0);
}

run().catch(async (err) => {
  console.error("Migration failed:", err);
  try {
    await mongoose.disconnect();
  } catch {}
  process.exit(1);
});
