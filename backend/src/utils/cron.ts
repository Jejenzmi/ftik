import logger from "./logger";
import cron from "node-cron";
import prisma from "./prisma";

export function startCronJobs() {
  // ── Every 30 minutes: auto-expire announcements ──────────────────────────
  cron.schedule("*/30 * * * *", async () => {
    try {
      const now = new Date();
      const expired = await prisma.announcement.updateMany({
        where: {
          status:  "ACTIVE",
          endDate: { lte: now, not: null },
        },
        data: { status: "INACTIVE" },
      });
      if (expired.count > 0) {
        logger.info(`[CRON] Auto-expired ${expired.count} announcements`);
      }

      // Auto-activate scheduled announcements
      const activated = await prisma.announcement.updateMany({
        where: {
          status:    "INACTIVE",
          startDate: { lte: now, not: null },
          OR: [{ endDate: null }, { endDate: { gt: now } }],
        },
        data: { status: "ACTIVE" },
      });
      if (activated.count > 0) {
        logger.info(`[CRON] Auto-activated ${activated.count} announcements`);
      }
    } catch (e) {
      logger.error("[CRON] Announcement job error:", e);
    }
  });

  // ── Daily at 02:00: clean old activity logs (keep 90 days) ───────────────
  cron.schedule("0 2 * * *", async () => {
    try {
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - 90);
      const deleted = await prisma.activityLog.deleteMany({
        where: { createdAt: { lt: cutoff } },
      });
      logger.info(`[CRON] Cleaned ${deleted.count} old activity log entries`);
    } catch (e) {
      logger.error("[CRON] Activity log cleanup error:", e);
    }
  });

  // ── Daily at 03:00: clean old page views (keep 30 days) ──────────────────
  cron.schedule("0 3 * * *", async () => {
    try {
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - 30);
      const deleted = await prisma.pageView.deleteMany({
        where: { createdAt: { lt: cutoff } },
      });
      logger.info(`[CRON] Cleaned ${deleted.count} old page view records`);
    } catch (e) {
      logger.error("[CRON] Page view cleanup error:", e);
    }
  });

  console.log("[CRON] All cron jobs started");
}
