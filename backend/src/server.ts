import app from "./app";
import prisma from "./utils/prisma";
import { startCronJobs } from "./utils/cron";
import logger from "./utils/logger";

const PORT = parseInt(process.env.PORT || "5000", 10);

async function main() {
  // Test database connection
  try {
    await prisma.$connect();
    logger.info("✅  Database terhubung (MySQL via Prisma)");
    startCronJobs();
  } catch (e) {
    logger.error("❌  Gagal terhubung ke database:", e);
    process.exit(1);
  }

  const server = app.listen(PORT, () => {
    logger.info(`
╔═══════════════════════════════════════════════╗
║          FTIK UNISMU Backend Server           ║
╠═══════════════════════════════════════════════╣
║  Status  : Running                            ║
║  Port    : ${PORT}                               ║
║  Env     : ${(process.env.NODE_ENV || "development").padEnd(10)}                   ║
║  API     : http://localhost:${PORT}/api           ║
║  Logs    : ./logs/                            ║
╚═══════════════════════════════════════════════╝
    `.trim());
  });

  // Graceful shutdown
  const shutdown = async (signal: string) => {
    logger.warn(`${signal} received. Shutting down gracefully...`);
    server.close(async () => {
      await prisma.$disconnect();
      logger.info("Database disconnected. Server stopped.");
      process.exit(0);
    });
  };

  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT",  () => shutdown("SIGINT"));
}

main().catch((e) => {
  logger.error("Server startup failed:", e);
  process.exit(1);
});
