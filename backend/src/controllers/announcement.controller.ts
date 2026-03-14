import { Request, Response } from "express";
import prisma from "../utils/prisma";
import {
  success, created, notFound, badRequest,
  asyncHandler, paginate,
} from "../utils/helpers";
import { AuthRequest } from "../middleware/auth";
import { AnnStatus, AnnPriority } from "@prisma/client";

// GET /api/announcements  (public)
export const getAnnouncements = asyncHandler(async (req: Request, res: Response) => {
  const { status, category, priority, search, page, limit } = req.query;

  const where: Record<string, unknown> = {};
  if (status)   where.status   = status as AnnStatus;
  if (category) where.category = category;
  if (priority) where.priority = priority as AnnPriority;
  if (search)   where.title    = { contains: search as string };

  const total = await prisma.announcement.count({ where });
  const pg    = paginate(page, limit, total);

  const items = await prisma.announcement.findMany({
    where,
    orderBy: [{ priority: "asc" }, { createdAt: "desc" }],
    skip: pg.skip,
    take: pg.limit,
    include: {
      author: { select: { id: true, fullName: true } },
    },
  });

  return success(res, { items, pagination: pg });
});

// GET /api/announcements/:id  (public)
export const getAnnouncementById = asyncHandler(async (req: Request, res: Response) => {
  const id = parseInt(String(req.params.id));
  const item = await prisma.announcement.findUnique({
    where: { id },
    include: { author: { select: { id: true, fullName: true } } },
  });
  if (!item) return notFound(res, "Pengumuman");
  return success(res, item);
});

// POST /api/admin/announcements
export const createAnnouncement = asyncHandler(async (req: AuthRequest, res: Response) => {
  const {
    title, titleEn, content, contentEn,
    category, priority, status,
    startDate, endDate,
  } = req.body;

  if (!title || !content || !category)
    return badRequest(res, "Judul, isi, dan kategori wajib diisi");

  const attachment = req.file
    ? `${process.env.BASE_URL}/uploads/announcements/${req.file.filename}`
    : undefined;

  const item = await prisma.announcement.create({
    data: {
      title, titleEn: titleEn || null,
      content, contentEn: contentEn || null,
      category,
      priority: (priority as AnnPriority) || "NORMAL",
      status: (status as AnnStatus) || "ACTIVE",
      attachment,
      startDate: startDate ? new Date(startDate) : null,
      endDate:   endDate   ? new Date(endDate)   : null,
      authorId: req.user!.userId,
    },
  });

  await prisma.activityLog.create({
    data: {
      userId: req.user!.userId, action: "CREATE",
      entity: "announcements", entityId: item.id,
      description: `Pengumuman baru: "${title}"`,
      ipAddress: req.ip?.slice(0, 45) ?? null,
    },
  });

  return created(res, item, "Pengumuman berhasil dibuat");
});

// PUT /api/admin/announcements/:id
export const updateAnnouncement = asyncHandler(async (req: AuthRequest, res: Response) => {
  const id = parseInt(String(req.params.id));
  const existing = await prisma.announcement.findUnique({ where: { id } });
  if (!existing) return notFound(res, "Pengumuman");

  const {
    title, titleEn, content, contentEn,
    category, priority, status,
    startDate, endDate,
  } = req.body;

  const attachment = req.file
    ? `${process.env.BASE_URL}/uploads/announcements/${req.file.filename}`
    : existing.attachment;

  const item = await prisma.announcement.update({
    where: { id },
    data: {
      title: title || existing.title,
      titleEn: titleEn ?? existing.titleEn,
      content: content || existing.content,
      contentEn: contentEn ?? existing.contentEn,
      category: category || existing.category,
      priority: (priority as AnnPriority) || existing.priority,
      status: (status as AnnStatus) || existing.status,
      attachment,
      startDate: startDate ? new Date(startDate) : existing.startDate,
      endDate:   endDate   ? new Date(endDate)   : existing.endDate,
    },
  });

  await prisma.activityLog.create({
    data: {
      userId: req.user!.userId, action: "UPDATE",
      entity: "announcements", entityId: id,
      description: `Pengumuman diperbarui: "${item.title}"`,
      ipAddress: req.ip?.slice(0, 45) ?? null,
    },
  });

  return success(res, item, "Pengumuman berhasil diperbarui");
});

// DELETE /api/admin/announcements/:id
export const deleteAnnouncement = asyncHandler(async (req: AuthRequest, res: Response) => {
  const id = parseInt(String(req.params.id));
  const existing = await prisma.announcement.findUnique({ where: { id } });
  if (!existing) return notFound(res, "Pengumuman");

  await prisma.announcement.delete({ where: { id } });

  await prisma.activityLog.create({
    data: {
      userId: req.user!.userId, action: "DELETE",
      entity: "announcements", entityId: id,
      description: `Pengumuman dihapus: "${existing.title}"`,
      ipAddress: req.ip?.slice(0, 45) ?? null,
    },
  });

  return success(res, null, "Pengumuman berhasil dihapus");
});

// PATCH /api/admin/announcements/:id/status
export const toggleAnnouncementStatus = asyncHandler(async (req: AuthRequest, res: Response) => {
  const id = parseInt(String(req.params.id));
  const existing = await prisma.announcement.findUnique({ where: { id } });
  if (!existing) return notFound(res, "Pengumuman");

  const newStatus: AnnStatus = existing.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
  const item = await prisma.announcement.update({
    where: { id }, data: { status: newStatus },
  });

  return success(res, item, `Status diubah menjadi ${newStatus}`);
});
