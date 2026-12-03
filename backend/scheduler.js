import cron from "node-cron";
import CreatePaper from "./models/CreatePaper.js";
import Attempt from "./models/Attempt.js";
import Application from "./models/Application.js";
import { sendExamPassSMS } from "./utils/smsService.js";

/**
 * Scheduled task to send result SMS at 11:00 AM daily
 * for exams whose resultDate is today.
 */
export const initScheduledSms = () => {
  // Cron schedule: 0 11 * * * (At 11:00 AM every day)
  // For testing or based on user's "morning 11 pm" (likely 11 AM)
  cron.schedule("0 11 * * *", async () => {
    console.log("🕒 [Cron] Starting scheduled result SMS task at 11:00 AM...");
    
    try {
      const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
      
      // 1. Find tests that are scheduled to show result today and NOT shown instantly
      const tests = await CreatePaper.find({
        resultDate: today,
        showResult: false // If true, they already got instant SMS
      });

      console.log(`🕒 [Cron] Found ${tests.length} tests scheduled for result declaration today (${today}).`);

      for (const test of tests) {
        // 2. Find all successful attempts for this test
        const attempts = await Attempt.find({
          testId: test._id,
          score: { $gte: test.passingMarks || 0 }
        }).populate("applicationId");

        console.log(`🕒 [Cron] Test "${test.title}": Found ${attempts.length} passing candidates.`);

        for (const attempt of attempts) {
          const application = attempt.applicationId;
          if (application && application.mobile) {
            console.log(`🕒 [Cron] Sending result SMS to ${application.candidateName} (${application.mobile})`);
            
            await sendExamPassSMS(
              application.mobile,
              application.applicationNumber,
              attempt.score,
              test.mouStartDate || "N/A",
              test.mouEndDate || "N/A"
            ).catch(err => console.error(`❌ [Cron] Failed to send SMS to ${application.mobile}:`, err));
          }
        }
      }
      
      console.log("🕒 [Cron] Scheduled result SMS task completed.");
    } catch (error) {
      console.error("❌ [Cron] Error in scheduled result SMS task:", error);
    }
  });
};

/**
 * Scheduled task to automatically escalate pending claims
 * that have passed their 7-day stage deadline.
 */
import Claim from "./models/Claim.js";
import Employee from "./models/Employee.js";

export const initClaimEscalationCron = () => {
  // Run daily at midnight
  cron.schedule("0 0 * * *", async () => {
    console.log("🕒 [Cron] Starting claim auto-escalation task...");
    
    try {
      const pendingClaims = await Claim.find({
        status: "pending",
        stageDeadline: { $lt: new Date() },
        currentStage: { $ne: "ADMIN" } 
      }).populate('card');

      console.log(`🕒 [Cron] Found ${pendingClaims.length} claims past deadline.`);

      for (const claim of pendingClaims) {
        if (!claim.card || claim.currentStage === "COMPLETED") continue;
        
        const issuerEmployee = await Employee.findOne({ userId: claim.card.issuedBy });
        
        let routeState = claim.card.state || "";
        let routeDistrict = claim.card.district || "";
        let routeBlock = claim.card.block || null;
        let routePanchayat = claim.card.villageCity || null;

        if (issuerEmployee) {
          routeState = issuerEmployee.workingState || routeState;
          routeDistrict = issuerEmployee.workingDistrict || routeDistrict;
          routeBlock = issuerEmployee.workingBlock || null;
          routePanchayat = issuerEmployee.workingPanchayat || null;
        }

        const hierarchyOrder = ["PE", "BS", "DM", "ZC", "RM", "ADMIN"];
        let startIdx = hierarchyOrder.indexOf(claim.currentStage) + 1;
        if (startIdx <= 0) startIdx = hierarchyOrder.indexOf("ADMIN");

        let nextStage = "ADMIN";

        for (let i = startIdx; i < hierarchyOrder.length - 1; i++) {
          const targetRole = hierarchyOrder[i];
          let query = { role: targetRole, status: "Active" };
          let isValidLocation = false;

          if (targetRole === 'PE' && routePanchayat) {
             query.$or = [
                 { workingPanchayat: routePanchayat },
                 { workingPanchayats: routePanchayat }
             ];
             isValidLocation = true;
          } else if (targetRole === 'BS' && routeBlock) {
             query.$and = [
               { workingBlock: routeBlock },
               { $or: [
                   { isAllPanchayatsAssigned: true },
                   { workingPanchayats: routePanchayat || null }
                 ]
               }
             ];
             if (!routePanchayat) {
                query = { role: 'BS', status: 'Active', workingBlock: routeBlock };
             }
             isValidLocation = true;
          } else if (targetRole === 'DM' && routeDistrict) {
             const distName = routeDistrict.toString().split('/')[0].trim();
             const safeDist = distName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
             
             if (routeBlock) {
                query.$and = [
                  { workingDistrict: { $regex: new RegExp(`^${safeDist}`, 'i') } },
                  { $or: [
                      { isAllBlocksAssigned: true },
                      { workingBlocks: routeBlock || null }
                    ]
                  }
                ];
             } else {
                query = { role: 'DM', status: 'Active', workingDistrict: { $regex: new RegExp(`^${safeDist}`, 'i') } };
             }
             isValidLocation = true;
          } else if (targetRole === 'ZC' && routeDistrict) {
             const distName = routeDistrict.toString().split('/')[0].trim();
             const safeDist = distName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
             query.workingDistrict = { $regex: new RegExp(`(^|,\\s*)${safeDist}`, 'i') };
             isValidLocation = true;
          } else if (targetRole === 'RM' && routeState) {
             const stateName = routeState.toString().split('/')[0].trim();
             const safeState = stateName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
             query.workingState = { $regex: new RegExp(`^${safeState}`, 'i') };
             isValidLocation = true;
          }

          if (isValidLocation) {
             const foundEmp = await Employee.findOne(query);
             if (foundEmp) {
                 nextStage = targetRole;
                 break;
             }
          }
        }

        // Add history record for bypass
        claim.approvalHistory.push({
          role: claim.currentStage,
          status: "bypassed_due_to_inactivity",
          remark: "Automatically forwarded to next stage due to 7-day inactivity.",
          date: Date.now()
        });

        claim.currentStage = nextStage;
        claim.stageDeadline = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
        await claim.save();
      }
      
      console.log("🕒 [Cron] Claim auto-escalation completed.");
    } catch (error) {
      console.error("❌ [Cron] Error in claim auto-escalation task:", error);
    }
  });
};

/**
 * Scheduled task to automatically assign certificates on 1st of every month
 * for the preceding month based on card creation and target achievements.
 */
import crypto from "crypto";
import Gallery from "./models/Gallery.js";
import SchedulerRun from "./models/SchedulerRun.js";
import { processAutoAssignmentEngine } from "./controllers/certificateController.js";

function getIstDateString(date = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function getIstHour(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    hour12: false,
  }).formatToParts(date);
  return Number(parts.find((p) => p.type === "hour")?.value ?? 0);
}

/**
 * Daily Gallery Promotional Points job (idempotent per IST date via scheduler_runs unique key).
 * Increments `promotionalPoints` by an independent random integer in [50, 100]
 * for every active, non-deleted gallery image. Never modifies `appreciationCount`.
 */
export async function runGalleryPromotionalPointsJob(dateOverride = null) {
  const runDateIst = dateOverride || getIstDateString();
  const runKey = `gallery-promo:${runDateIst}`;

  let runDoc;
  try {
    runDoc = await SchedulerRun.create({
      runKey,
      jobName: "gallery-promo",
      runDateIst,
      status: "running",
    });
  } catch (err) {
    if (err?.code === 11000) {
      console.log(`🕒 [Cron] Gallery promo job skipped for ${runDateIst} (already executed: ${runKey}).`);
      return { skipped: true, runKey, runDateIst, updatedCount: 0 };
    }
    throw err;
  }

  try {
    const activeImages = await Gallery.find(
      { isActive: true, isDeleted: { $ne: true } },
      { _id: 1 }
    ).lean();

    let updatedCount = 0;
    if (activeImages.length > 0) {
      const bulkOps = activeImages.map((img) => {
        const points = crypto.randomInt(50, 101);
        return {
          updateOne: {
            filter: { _id: img._id, isActive: true, isDeleted: { $ne: true } },
            update: { $inc: { promotionalPoints: points } },
          },
        };
      });
      const result = await Gallery.bulkWrite(bulkOps, { ordered: false });
      updatedCount = result.modifiedCount ?? activeImages.length;
    }

    await SchedulerRun.updateOne(
      { _id: runDoc._id },
      { $set: { status: "success", updatedCount } }
    );

    console.log(
      `🕒 [Cron] Gallery promo job succeeded for ${runDateIst}: updated ${updatedCount} active image(s).`
    );
    return { skipped: false, status: "success", runKey, runDateIst, updatedCount };
  } catch (error) {
    await SchedulerRun.updateOne(
      { _id: runDoc._id },
      { $set: { status: "failed", errorMessage: error?.message || "Unknown error" } }
    ).catch(() => {});
    console.error(`❌ [Cron] Gallery promo job failed for ${runDateIst}:`, error);
    return { skipped: false, status: "failed", runKey, runDateIst, error: error?.message };
  }
}

export const initGalleryPromoCron = () => {
  // Log if today's 07:00 IST window already passed without a run (never backfill on startup)
  const todayIst = getIstDateString();
  if (getIstHour() >= 7) {
    SchedulerRun.exists({ runKey: `gallery-promo:${todayIst}` })
      .then((exists) => {
        if (!exists) {
          console.log(
            `🕒 [Cron] Gallery promo run for ${todayIst} 07:00 IST was missed while server was down; skipping backfill until next 07:00 IST.`
          );
        }
      })
      .catch(() => {});
  }

  // Schedule daily at 07:00 Asia/Kolkata
  cron.schedule(
    "0 7 * * *",
    async () => {
      await runGalleryPromotionalPointsJob();
    },
    { timezone: "Asia/Kolkata" }
  );
};

export const initCertificateAutoAssignCron = () => {
  // Cron schedule: 0 0 1 * * (At 00:00 AM on the 1st day of every month)
  cron.schedule("0 0 1 * *", async () => {
    console.log("🕒 [Cron] Starting monthly Certificate Auto-Assignment task...");
    try {
      const now = new Date();
      // Calculate previous month and year
      const prevDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const prevMonth = prevDate.getMonth() + 1;
      const prevYear = prevDate.getFullYear();

      console.log(`🕒 [Cron] Evaluating certificate auto-assignment for Month: ${prevMonth}/${prevYear}`);
      const result = await processAutoAssignmentEngine(prevMonth, prevYear);
      console.log("🕒 [Cron] Certificate auto-assignment task completed:", result.message);
    } catch (error) {
      console.error("❌ [Cron] Error in Certificate Auto-Assignment task:", error);
    }
  });
};
