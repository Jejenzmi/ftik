import { Request, Response } from "express";
import fs from "fs";
import path from "path";
import sharp from "sharp";
import prisma from "../utils/prisma";
import {
  success, created, notFound, badRequest,
  asyncHandler, paginate, formatFileSize,
} from "../utils/helpers";
import { AuthRequest } from "../middleware/auth";
import { detectMediaType } from "../middleware/upload";
import { MediaType } from "@prisma/client";

const BASE_URL    = process.env.BASE_URL || "http://localhost:5000";
const UPLOAD_BASE = process.env.UPLOAD_DIR || "uploads";

// GET /api/admin/media
export const getMedia = asyncHandler(async (req: Request, res: Response) => {
  const { type, folder, search, page, limit } = req.query;

  const where: Record<string, unknown> = {};
  if (type)   where.type   = type as MediaType;
  if (folder) where.folder = folder;
  if (search) where.originalName = { contains: search as string };

  const total = await prisma.media.count({ where });
  const pg    = paginate(page, limit, total);

  const items = await prisma.media.findMany({
    where,
    orderBy: { createdAt: "desc" },
    skip: pg.skip,
    take: pg.limit,
  });

  // Convert BigInt size to number for JSON
  const mapped = items.map(m => ({ ...m, size: Number(m.size) }));

  return success(res, { items: mapped, pagination: pg });
});

// GET /api/admin/media/:id
export const getMediaById = asyncHandler(async (req: Request, res: Response) => {
  const id = parseInt(String(req.params.id));
  const item = await prisma.media.findUnique({ where: { id } });
  if (!item) return notFound(res, "Media");
  return success(res, { ...item, size: Number(item.size) });
});

// POST /api/admin/media/upload  (single)
export const uploadSingleMedia = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.file) return badRequest(res, "File tidak ditemukan");

  const folder   = String(req.query.folder || "general") || "general";
  const fileType = detectMediaType(req.file.mimetype);
  const fileUrl  = `${BASE_URL}/${UPLOAD_BASE}/${folder}/${req.file.filename}`;

  let width: number | undefined;
  let height: number | undefined;

  // Get image dimensions if image
  if (fileType === "IMAGE") {
    try {
      const meta = await sharp(req.file.path).metadata();
      width  = meta.width;
      height = meta.height;
    } catch { /* non-critical */ }
  }

  const media = await prisma.media.create({
    data: {
      filename:     req.file.filename,
      originalName: req.file.originalname,
      mimeType:     req.file.mimetype,
      size:         BigInt(req.file.size),
      path:         req.file.path,
      url:          fileUrl,
      type:         fileType,
      width,
      height,
      folder,
      alt:     (req.body.alt as string)     || null,
      caption: (req.body.caption as string) || null,
      uploadedBy: req.user!.userId,
    },
  });

  await prisma.activityLog.create({
    data: {
      userId: req.user!.userId, action: "UPLOAD",
      entity: "media", entityId: media.id,
      description: `File diunggah: "${req.file.originalname}" (${formatFileSize(req.file.size)})`,
      ipAddress: req.ip?.slice(0, 45) ?? null,
    },
  });

  return created(res, { ...media, size: Number(media.size) }, "File berhasil diunggah");
});

// POST /api/admin/media/upload-multiple
export const uploadMultipleMedia = asyncHandler(async (req: AuthRequest, res: Response) => {
  const files = req.files as Express.Multer.File[];
  if (!files || files.length === 0) return badRequest(res, "Tidak ada file yang diunggah");

  const folder = String(req.query.folder || "general") || "general";
  const results = [];

  for (const file of files) {
    const fileType = detectMediaType(file.mimetype);
    const fileUrl  = `${BASE_URL}/${UPLOAD_BASE}/${folder}/${file.filename}`;

    let width: number | undefined;
    let height: number | undefined;

    if (fileType === "IMAGE") {
      try {
        const meta = await sharp(file.path).metadata();
        width  = meta.width;
        height = meta.height;
      } catch { /* non-critical */ }
    }

    const media = await prisma.media.create({
      data: {
        filename: file.filename, originalName: file.originalname,
        mimeType: file.mimetype, size: BigInt(file.size),
        path: file.path, url: fileUrl,
        type: fileType, width, height, folder,
        uploadedBy: req.user!.userId,
      },
    });

    results.push({ ...media, size: Number(media.size) });
  }

  await prisma.activityLog.create({
    data: {
      userId: req.user!.userId, action: "UPLOAD",
      entity: "media",
      description: `${files.length} file diunggah sekaligus`,
      ipAddress: req.ip?.slice(0, 45) ?? null,
    },
  });

  return created(res, results, `${files.length} file berhasil diunggah`);
});

// PUT /api/admin/media/:id  (update alt/caption)
export const updateMedia = asyncHandler(async (req: AuthRequest, res: Response) => {
  const id = parseInt(String(req.params.id));
  const existing = await prisma.media.findUnique({ where: { id } });
  if (!existing) return notFound(res, "Media");

  const { alt, caption, folder } = req.body;

  const item = await prisma.media.update({
    where: { id },
    data: { alt: alt ?? existing.alt, caption: caption ?? existing.caption, folder: folder || existing.folder },
  });

  return success(res, { ...item, size: Number(item.size) }, "Media berhasil diperbarui");
});

// DELETE /api/admin/media/:id
export const deleteMedia = asyncHandler(async (req: AuthRequest, res: Response) => {
  const id = parseInt(String(req.params.id));
  const existing = await prisma.media.findUnique({ where: { id } });
  if (!existing) return notFound(res, "Media");

  // Delete from disk
  try {
    const filePath = path.resolve(existing.path);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  } catch { /* file may already be gone */ }

  await prisma.media.delete({ where: { id } });

  await prisma.activityLog.create({
    data: {
      userId: req.user!.userId, action: "DELETE",
      entity: "media", entityId: id,
      description: `File dihapus: "${existing.originalName}"`,
      ipAddress: req.ip?.slice(0, 45) ?? null,
    },
  });

  return success(res, null, "Media berhasil dihapus");
});

// DELETE /api/admin/media/bulk
export const bulkDeleteMedia = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { ids } = req.body as { ids: number[] };
  if (!ids || !ids.length) return badRequest(res, "ID tidak valid");

  const items = await prisma.media.findMany({ where: { id: { in: ids } } });

  for (const item of items) {
    try {
      const filePath = path.resolve(item.path);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    } catch { /* ignore */ }
  }

  await prisma.media.deleteMany({ where: { id: { in: ids } } });

  return success(res, null, `${items.length} media berhasil dihapus`);
});

// GET /api/admin/media/stats
export const getMediaStats = asyncHandler(async (_req: Request, res: Response) => {
  const [total, byType, totalSize] = await Promise.all([
    prisma.media.count(),
    prisma.media.groupBy({ by: ["type"], _count: { id: true }, _sum: { size: true } }),
    prisma.media.aggregate({ _sum: { size: true } }),
  ]);

  return success(res, {
    total,
    totalSize: Number(totalSize._sum.size || 0),
    byType: byType.map(t => ({
      type: t.type,
      count: t._count.id,
      size: Number(t._sum.size || 0),
    })),
  });
});
