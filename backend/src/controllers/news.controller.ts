import { Request, Response } from "express";
import prisma from "../utils/prisma";
import {
  success, created, notFound, badRequest,
  asyncHandler, paginate, uniqueSlug,
} from "../utils/helpers";
import { sanitizeHtml, sanitizeText } from "../utils/sanitize";
import { AuthRequest } from "../middleware/auth";
import { NewsStatus } from "@prisma/client";
import fs from "fs";
import path from "path";

// GET /api/news  (public)
export const getNews = asyncHandler(async (req: Request, res: Response) => {
  const { category, status, featured, search, page, limit } = req.query;

  const where: Record<string, unknown> = {};
  if (status)   where.status   = status as NewsStatus;
  if (category) where.category = category;
  if (featured === "true") where.featured = true;
  if (search)   where.OR = [
    { title:   { contains: search as string } },
    { excerpt: { contains: search as string } },
  ];

  const total = await prisma.news.count({ where });
  const pg    = paginate(page, limit, total);

  const items = await prisma.news.findMany({
    where,
    orderBy: { createdAt: "desc" },
    skip: pg.skip,
    take: pg.limit,
    include: {
      author: { select: { id: true, fullName: true, username: true, avatar: true } },
    },
  });

  return success(res, { items, pagination: pg });
});

// GET /api/news/:slug  (public)
export const getNewsBySlug = asyncHandler(async (req: Request, res: Response) => {
  const item = await prisma.news.findUnique({
    where: { slug: String(req.params.slug) },
    include: { author: { select: { id: true, fullName: true, avatar: true } } },
  });
  if (!item) return notFound(res, "Berita");

  // Increment view
  await prisma.news.update({ where: { id: item.id }, data: { viewCount: { increment: 1 } } });

  return success(res, item);
});

// POST /api/admin/news
export const createNews = asyncHandler(async (req: AuthRequest, res: Response) => {
  const {
    title, titleEn, excerpt, excerptEn,
    content, contentEn, category, tags,
    status, featured,
  } = req.body;

  if (!title || !content || !category)
    return badRequest(res, "Judul, isi konten, dan kategori wajib diisi");

  const slug = await uniqueSlug(title, async (s) => !!(await prisma.news.findUnique({ where: { slug: s } })));

  const thumbnail = req.file
    ? `${process.env.BASE_URL}/uploads/${req.query.folder || "news"}/${req.file.filename}`
    : undefined;

  const item = await prisma.news.create({
    data: {
      title, titleEn: titleEn || null,
      slug,
      excerpt: excerpt || null,
      excerptEn: excerptEn || null,
      content,
      contentEn: contentEn || null,
      thumbnail,
      category,
      tags: tags || null,
      status: (status as NewsStatus) || "DRAFT",
      featured: featured === "true" || featured === true,
      authorId: req.user!.userId,
      publishedAt: status === "PUBLISH" ? new Date() : null,
    },
    include: { author: { select: { id: true, fullName: true } } },
  });

  await prisma.activityLog.create({
    data: {
      userId: req.user!.userId, action: "CREATE",
      entity: "news", entityId: item.id,
      description: `Berita baru dibuat: "${title}"`,
      ipAddress: req.ip?.slice(0, 45) ?? null,
    },
  });

  return created(res, item, "Berita berhasil dibuat");
});

// PUT /api/admin/news/:id
export const updateNews = asyncHandler(async (req: AuthRequest, res: Response) => {
  const id = parseInt(String(req.params.id));
  const existing = await prisma.news.findUnique({ where: { id } });
  if (!existing) return notFound(res, "Berita");

  const {
    title, titleEn, excerpt, excerptEn,
    content, contentEn, category, tags,
    status, featured,
  } = req.body;

  let slug = existing.slug;
  if (title && title !== existing.title) {
    slug = await uniqueSlug(title, async (s) => {
      const found = await prisma.news.findUnique({ where: { slug: s } });
      return !!found && found.id !== id;
    });
  }

  const thumbnail = req.file
    ? `${process.env.BASE_URL}/uploads/${req.query.folder || "news"}/${req.file.filename}`
    : existing.thumbnail;

  const item = await prisma.news.update({
    where: { id },
    data: {
      title: title || existing.title,
      titleEn: titleEn ?? existing.titleEn,
      slug,
      excerpt: excerpt ?? existing.excerpt,
      excerptEn: excerptEn ?? existing.excerptEn,
      content: content || existing.content,
      contentEn: contentEn ?? existing.contentEn,
      thumbnail,
      category: category || existing.category,
      tags: tags ?? existing.tags,
      status: (status as NewsStatus) || existing.status,
      featured: featured !== undefined ? (featured === "true" || featured === true) : existing.featured,
      publishedAt: status === "PUBLISH" && !existing.publishedAt ? new Date() : existing.publishedAt,
    },
  });

  await prisma.activityLog.create({
    data: {
      userId: req.user!.userId, action: "UPDATE",
      entity: "news", entityId: id,
      description: `Berita diperbarui: "${item.title}"`,
      ipAddress: req.ip?.slice(0, 45) ?? null,
    },
  });

  return success(res, item, "Berita berhasil diperbarui");
});

// DELETE /api/admin/news/:id
export const deleteNews = asyncHandler(async (req: AuthRequest, res: Response) => {
  const id = parseInt(String(req.params.id));
  const existing = await prisma.news.findUnique({ where: { id } });
  if (!existing) return notFound(res, "Berita");

  // Delete thumbnail file if local
  if (existing.thumbnail && existing.thumbnail.includes("/uploads/")) {
    const filename = existing.thumbnail.split("/uploads/").pop();
    if (filename) {
      const filePath = path.join(process.env.UPLOAD_DIR || "uploads", filename);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }
  }

  await prisma.news.delete({ where: { id } });

  await prisma.activityLog.create({
    data: {
      userId: req.user!.userId, action: "DELETE",
      entity: "news", entityId: id,
      description: `Berita dihapus: "${existing.title}"`,
      ipAddress: req.ip?.slice(0, 45) ?? null,
    },
  });

  return success(res, null, "Berita berhasil dihapus");
});

// PATCH /api/admin/news/:id/status
export const toggleNewsStatus = asyncHandler(async (req: AuthRequest, res: Response) => {
  const id = parseInt(String(req.params.id));
  const { status } = req.body;
  if (!["DRAFT", "PUBLISH", "ARCHIVED"].includes(status))
    return badRequest(res, "Status tidak valid");

  const item = await prisma.news.update({
    where: { id },
    data: {
      status: status as NewsStatus,
      publishedAt: status === "PUBLISH" ? new Date() : undefined,
    },
  });

  return success(res, item, `Status berita diubah menjadi ${status}`);
});

// GET /api/admin/news/categories
export const getNewsCategories = asyncHandler(async (_req: Request, res: Response) => {
  const cats = await prisma.news.groupBy({
    by: ["category"],
    _count: { id: true },
    orderBy: { _count: { id: "desc" } },
  });
  return success(res, cats.map(c => ({ category: c.category, count: c._count.id })));
});
