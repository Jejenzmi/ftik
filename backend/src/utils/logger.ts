import winston from "winston";
import path from "path";
import fs from "fs";
import "winston-daily-rotate-file";

// Ensure logs directory exists
const LOG_DIR = path.resolve("logs");
if (!fs.existsSync(LOG_DIR)) fs.mkdirSync(LOG_DIR, { recursive: true });

const { combine, timestamp, printf, colorize, errors } = winston.format;

const logFormat = printf(({ level, message, timestamp, stack }) => {
  return `${timestamp} [${level.toUpperCase()}]: ${stack || message}`;
});

const logger = winston.createLogger({
  level: process.env.NODE_ENV === "production" ? "info" : "debug",
  format: combine(
    errors({ stack: true }),
    timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
    logFormat,
  ),
  transports: [
    // Console output (always)
    new winston.transports.Console({
      format: combine(
        colorize({ all: true }),
        errors({ stack: true }),
        timestamp({ format: "HH:mm:ss" }),
        logFormat,
      ),
      silent: process.env.NODE_ENV === "test",
    }),

    // Daily rotating file — errors only
    new (winston.transports as any).DailyRotateFile({
      filename:     path.join(LOG_DIR, "error-%DATE%.log"),
      datePattern:  "YYYY-MM-DD",
      level:        "error",
      maxSize:      "10m",
      maxFiles:     "30d",
      zippedArchive: true,
    }),

    // Daily rotating file — all logs
    new (winston.transports as any).DailyRotateFile({
      filename:     path.join(LOG_DIR, "combined-%DATE%.log"),
      datePattern:  "YYYY-MM-DD",
      maxSize:      "20m",
      maxFiles:     "14d",
      zippedArchive: true,
    }),
  ],
  exceptionHandlers: [
    new (winston.transports as any).DailyRotateFile({
      filename:    path.join(LOG_DIR, "exceptions-%DATE%.log"),
      datePattern: "YYYY-MM-DD",
      maxFiles:    "30d",
    }),
  ],
  rejectionHandlers: [
    new (winston.transports as any).DailyRotateFile({
      filename:    path.join(LOG_DIR, "rejections-%DATE%.log"),
      datePattern: "YYYY-MM-DD",
      maxFiles:    "30d",
    }),
  ],
});

export default logger;
