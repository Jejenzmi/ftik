import { Response } from "express";

// ─── Standard API Response ──────────────────────────────────────────────────
export const success = (
  res: Response,
  data: unknown,
  message = "Success",
  statusCode = 200
) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

export const created = (res: Response, data: unknown, message = "Created successfully") =>
  success(res, data, message, 201);

export const error = (
  res: Response,
  message = "Internal Server Error",
  statusCode = 500,
  errors?: unknown
) => {
  return res.status(statusCode).json({
    success: false,
    message,
    errors: errors ?? null,
  });
};

export const notFound = (res: Response, entity = "Resource") =>
  error(res, `${entity} tidak ditemukan`, 404);

export const unauthorized = (res: Response, msg = "Tidak memiliki akses") =>
  error(res, msg, 401);

export const forbidden = (res: Response, msg = "Akses ditolak") =>
  error(res, msg, 403);

export const badRequest = (res: Response, msg = "Request tidak valid", errs?: unknown) =>
  error(res, msg, 400, errs);

// ─── Slug Generator ──────────────────────────────────────────────────────────
export const slugify = (text: string): string =>
  text
    .toLowerCase()
    .replace(/[àáâãäå]/g, "a")
    .replace(/[èéêë]/g, "e")
    .replace(/[ìíîï]/g, "i")
    .replace(/[òóôõö]/g, "o")
    .replace(/[ùúûü]/g, "u")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 200);

export const uniqueSlug = async (
  text: string,
  checkFn: (slug: string) => Promise<boolean>
): Promise<string> => {
  let slug = slugify(text);
  let suffix = 0;
  let candidate = slug;
  while (await checkFn(candidate)) {
    suffix++;
    candidate = `${slug}-${suffix}`;
  }
  return candidate;
};

// ─── Pagination Helper ───────────────────────────────────────────────────────
export interface PaginationResult {
  page: number;
  limit: number;
  skip: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export const paginate = (
  queryPage: unknown,
  queryLimit: unknown,
  total: number
): PaginationResult => {
  const page  = Math.max(1, parseInt(String(queryPage ?? 1), 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(String(queryLimit ?? 10), 10) || 10));
  const skip  = (page - 1) * limit;
  const totalPages = Math.ceil(total / limit);
  return {
    page, limit, skip, total, totalPages,
    hasNext: page < totalPages,
    hasPrev: page > 1,
  };
};

// ─── File Size Formatter ─────────────────────────────────────────────────────
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
};

// ─── Async Wrapper ───────────────────────────────────────────────────────────
import { Request, NextFunction } from "express";
type AsyncHandler = (req: Request, res: Response, next: NextFunction) => Promise<unknown>;
export const asyncHandler =
  (fn: AsyncHandler) => (req: Request, res: Response, next: NextFunction) =>
    Promise.resolve(fn(req, res, next)).catch(next);
