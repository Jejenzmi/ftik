import { Request, Response, NextFunction } from "express";
import { Prisma } from "@prisma/client";
import logger from "../utils/logger";

interface AppError extends Error {
  statusCode?: number;
  code?: string;
}

export const errorHandler = (
  err: AppError,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  logger.error(`${err.name}: ${err.message}${process.env.NODE_ENV === "development" ? "\n" + err.stack : ""}`);

  // Multer errors
  if (err.code === "LIMIT_FILE_SIZE") {
    res.status(413).json({ success: false, message: "Ukuran file terlalu besar. Maksimal 50MB." });
    return;
  }

  // Prisma errors
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    switch (err.code) {
      case "P2002":
        res.status(409).json({ success: false, message: "Data sudah ada (duplikat). Periksa kembali input Anda.", field: (err.meta?.target as string[])?.join(", ") });
        return;
      case "P2025":
        res.status(404).json({ success: false, message: "Data tidak ditemukan." });
        return;
      case "P2003":
        res.status(400).json({ success: false, message: "Referensi data tidak valid (foreign key constraint)." });
        return;
      default:
        res.status(400).json({ success: false, message: "Terjadi kesalahan pada database.", code: err.code });
        return;
    }
  }

  if (err instanceof Prisma.PrismaClientValidationError) {
    res.status(400).json({ success: false, message: "Input data tidak valid." });
    return;
  }

  // JWT errors
  if (err.name === "JsonWebTokenError") {
    res.status(401).json({ success: false, message: "Token tidak valid." });
    return;
  }
  if (err.name === "TokenExpiredError") {
    res.status(401).json({ success: false, message: "Token sudah kedaluwarsa." });
    return;
  }

  // Generic
  const status = err.statusCode || 500;
  const message = status === 500
    ? "Terjadi kesalahan internal pada server. Silakan coba beberapa saat lagi."
    : err.message || "Terjadi kesalahan.";

  res.status(status).json({ success: false, message });
};

export const notFoundHandler = (_req: Request, res: Response): void => {
  res.status(404).json({ success: false, message: "Endpoint tidak ditemukan." });
};
