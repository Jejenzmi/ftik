import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import prisma from "../utils/prisma";
import {
  success, created, notFound, badRequest, asyncHandler, paginate,
} from "../utils/helpers";
import { AuthRequest } from "../middleware/auth";

// ════════════════════════════════════════════════════════════
//  EXTERNAL LINKS
// ════════════════════════════════════════════════════════════

export const getLinks = asyncHandler(async (req: Request, res: Response) => {
  const { category, active, page, limit } = req.query;
  const where: Record<string, unknown> = {};
  if (category) where.category = category;
  if (active !== undefined) where.isActive = active === "true";

  const total = await prisma.externalLink.count({ where });
  const pg    = paginate(page, limit, total);
  const items = await prisma.externalLink.findMany({
    where, orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    skip: pg.skip, take: pg.limit,
  });
  return success(res, { items, pagination: pg });
});

export const createLink = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { title, url, description, icon, category, isActive, sortOrder } = req.body;
  if (!title || !url || !category) return badRequest(res, "Judul, URL, dan kategori wajib diisi");

  const item = await prisma.externalLink.create({
    data: {
      title, url, description: description || null,
      icon: icon || null, category,
      isActive: isActive !== false && isActive !== "false",
      sortOrder: parseInt(sortOrder) || 0,
    },
  });

  await prisma.activityLog.create({
    data: {
      userId: req.user!.userId, action: "CREATE", entity: "external_links", entityId: item.id,
      description: `Hyperlink baru: "${title}"`, ipAddress: req.ip?.slice(0, 45) ?? null,
    },
  });

  return created(res, item, "Hyperlink berhasil ditambahkan");
});

export const updateLink = asyncHandler(async (req: AuthRequest, res: Response) => {
  const id = parseInt(String(req.params.id));
  const existing = await prisma.externalLink.findUnique({ where: { id } });
  if (!existing) return notFound(res, "Hyperlink");

  const { title, url, description, icon, category, isActive, sortOrder } = req.body;

  const item = await prisma.externalLink.update({
    where: { id },
    data: {
      title: title || existing.title, url: url || existing.url,
      description: description ?? existing.description,
      icon: icon ?? existing.icon, category: category || existing.category,
      isActive: isActive !== undefined ? (isActive !== false && isActive !== "false") : existing.isActive,
      sortOrder: sortOrder !== undefined ? parseInt(sortOrder) : existing.sortOrder,
    },
  });
  return success(res, item, "Hyperlink berhasil diperbarui");
});

export const deleteLink = asyncHandler(async (req: AuthRequest, res: Response) => {
  const id = parseInt(String(req.params.id));
  const existing = await prisma.externalLink.findUnique({ where: { id } });
  if (!existing) return notFound(res, "Hyperlink");
  await prisma.externalLink.delete({ where: { id } });
  return success(res, null, "Hyperlink berhasil dihapus");
});

export const trackLinkClick = asyncHandler(async (req: Request, res: Response) => {
  const id = parseInt(String(req.params.id));
  const item = await prisma.externalLink.update({
    where: { id }, data: { clickCount: { increment: 1 } },
  });
  return success(res, { clickCount: item.clickCount });
});

// ════════════════════════════════════════════════════════════
//  STUDY PROGRAMS
// ════════════════════════════════════════════════════════════

export const getStudyPrograms = asyncHandler(async (req: Request, res: Response) => {
  const { active } = req.query;
  const where: Record<string, unknown> = {};
  if (active !== undefined) where.isActive = active === "true";

  const items = await prisma.studyProgram.findMany({
    where, orderBy: { sortOrder: "asc" },
  });
  return success(res, items);
});

export const getStudyProgramBySlug = asyncHandler(async (req: Request, res: Response) => {
  const item = await prisma.studyProgram.findUnique({ where: { slug: String(req.params.slug) } });
  if (!item) return notFound(res, "Program Studi");
  return success(res, item);
});

export const updateStudyProgram = asyncHandler(async (req: AuthRequest, res: Response) => {
  const id = parseInt(String(req.params.id));
  const existing = await prisma.studyProgram.findUnique({ where: { id } });
  if (!existing) return notFound(res, "Program Studi");

  const {
    name, nameEn, level, accreditation, headName,
    description, descriptionEn, vision, mission,
    icon, color, studentCount, isActive, sortOrder,
  } = req.body;

  const item = await prisma.studyProgram.update({
    where: { id },
    data: {
      name: name || existing.name, nameEn: nameEn || existing.nameEn,
      level: level || existing.level, accreditation: accreditation || existing.accreditation,
      headName: headName ?? existing.headName,
      description: description ?? existing.description,
      descriptionEn: descriptionEn ?? existing.descriptionEn,
      vision: vision ?? existing.vision, mission: mission ?? existing.mission,
      icon: icon ?? existing.icon, color: color ?? existing.color,
      studentCount: studentCount !== undefined ? parseInt(studentCount) : existing.studentCount,
      isActive: isActive !== undefined ? (isActive !== false && isActive !== "false") : existing.isActive,
      sortOrder: sortOrder !== undefined ? parseInt(sortOrder) : existing.sortOrder,
    },
  });

  await prisma.activityLog.create({
    data: {
      userId: req.user!.userId, action: "UPDATE", entity: "study_programs", entityId: id,
      description: `Program studi diperbarui: "${item.name}"`, ipAddress: req.ip?.slice(0, 45) ?? null,
    },
  });

  return success(res, item, "Program studi berhasil diperbarui");
});

// ════════════════════════════════════════════════════════════
//  SETTINGS
// ════════════════════════════════════════════════════════════

export const getSettings = asyncHandler(async (req: Request, res: Response) => {
  const { group } = req.query;
  const where = group ? { group: group as string } : {};
  const items = await prisma.setting.findMany({ where, orderBy: { group: "asc" } });

  // Convert to key-value map per group
  const grouped: Record<string, Record<string, string>> = {};
  for (const s of items) {
    if (!grouped[s.group]) grouped[s.group] = {};
    grouped[s.group][s.key] = s.value;
  }
  return success(res, grouped);
});

export const updateSettings = asyncHandler(async (req: AuthRequest, res: Response) => {
  const updates = req.body as Record<string, string>;
  if (!updates || typeof updates !== "object")
    return badRequest(res, "Data pengaturan tidak valid");

  const promises = Object.entries(updates).map(([key, value]) =>
    prisma.setting.upsert({
      where: { key },
      update: { value: String(value) },
      create: { key, value: String(value), group: "general", label: key, type: "text" },
    })
  );

  await Promise.all(promises);

  await prisma.activityLog.create({
    data: {
      userId: req.user!.userId, action: "UPDATE", entity: "settings",
      description: `Pengaturan diperbarui: ${Object.keys(updates).join(", ")}`,
      ipAddress: req.ip?.slice(0, 45) ?? null,
    },
  });

  return success(res, null, "Pengaturan berhasil disimpan");
});

// ════════════════════════════════════════════════════════════
//  GALLERY
// ════════════════════════════════════════════════════════════

export const getGallery = asyncHandler(async (req: Request, res: Response) => {
  const { category, page, limit } = req.query;
  const where: Record<string, unknown> = { isVisible: true };
  if (category) where.category = category;

  const total = await prisma.gallery.count({ where });
  const pg    = paginate(page, limit, total);
  const items = await prisma.gallery.findMany({
    where, orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    skip: pg.skip, take: pg.limit,
  });
  return success(res, { items, pagination: pg });
});

export const createGallery = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { title, titleEn, description, imageUrl, category, sortOrder } = req.body;

  const imageUrlFinal = req.file
    ? `${process.env.BASE_URL}/uploads/gallery/${req.file.filename}`
    : imageUrl;

  if (!title || !imageUrlFinal) return badRequest(res, "Judul dan gambar wajib diisi");

  const item = await prisma.gallery.create({
    data: {
      title, titleEn: titleEn || null, description: description || null,
      imageUrl: imageUrlFinal, category: category || null,
      sortOrder: parseInt(sortOrder) || 0,
    },
  });
  return created(res, item, "Galeri berhasil ditambahkan");
});

export const deleteGallery = asyncHandler(async (req: AuthRequest, res: Response) => {
  const id = parseInt(String(req.params.id));
  const existing = await prisma.gallery.findUnique({ where: { id } });
  if (!existing) return notFound(res, "Galeri");
  await prisma.gallery.delete({ where: { id } });
  return success(res, null, "Item galeri berhasil dihapus");
});

// ════════════════════════════════════════════════════════════
//  DASHBOARD STATS
// ════════════════════════════════════════════════════════════

export const getDashboardStats = asyncHandler(async (_req: Request, res: Response) => {
  const now   = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [
    totalNews, publishedNews, draftNews,
    totalAnnouncements, activeAnnouncements,
    totalMedia, totalMediaSize,
    totalMenus, totalLinks,
    recentNews, recentActivity,
    viewsToday, viewsThisMonth,
    mediaByType,
  ] = await Promise.all([
    prisma.news.count(),
    prisma.news.count({ where: { status: "PUBLISH" } }),
    prisma.news.count({ where: { status: "DRAFT" } }),
    prisma.announcement.count(),
    prisma.announcement.count({ where: { status: "ACTIVE" } }),
    prisma.media.count(),
    prisma.media.aggregate({ _sum: { size: true } }),
    prisma.menu.count(),
    prisma.externalLink.count(),
    prisma.news.findMany({
      take: 5, orderBy: { createdAt: "desc" },
      select: { id: true, title: true, status: true, createdAt: true, viewCount: true },
    }),
    prisma.activityLog.findMany({
      take: 10, orderBy: { createdAt: "desc" },
      include: { user: { select: { fullName: true, username: true } } },
    }),
    prisma.pageView.count({ where: { createdAt: { gte: today } } }),
    prisma.pageView.count({ where: { createdAt: { gte: thisMonth } } }),
    prisma.media.groupBy({ by: ["type"], _count: { id: true } }),
  ]);

  return success(res, {
    news: { total: totalNews, published: publishedNews, draft: draftNews },
    announcements: { total: totalAnnouncements, active: activeAnnouncements },
    media: {
      total: totalMedia,
      totalSize: Number(totalMediaSize._sum.size || 0),
      byType: mediaByType,
    },
    menus: { total: totalMenus },
    links: { total: totalLinks },
    pageViews: { today: viewsToday, thisMonth: viewsThisMonth },
    recentNews,
    recentActivity,
  });
});

// ════════════════════════════════════════════════════════════
//  USERS (admin management)
// ════════════════════════════════════════════════════════════

export const getUsers = asyncHandler(async (_req: Request, res: Response) => {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true, username: true, email: true,
      fullName: true, role: true, isActive: true,
      lastLogin: true, createdAt: true,
    },
  });
  return success(res, users);
});

export const createUser = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { username, email, password, fullName, role } = req.body;
  if (!username || !email || !password || !fullName)
    return badRequest(res, "Semua field wajib diisi");

  const hashed = await bcrypt.hash(password, 12);
  const user = await prisma.user.create({
    data: { username, email, password: hashed, fullName, role: role || "ADMIN" },
    select: { id: true, username: true, email: true, fullName: true, role: true, createdAt: true },
  });
  return created(res, user, "User berhasil dibuat");
});

export const updateUser = asyncHandler(async (req: AuthRequest, res: Response) => {
  const id = parseInt(String(req.params.id));
  const existing = await prisma.user.findUnique({ where: { id } });
  if (!existing) return notFound(res, "User");

  const { fullName, email, role, isActive } = req.body;

  const user = await prisma.user.update({
    where: { id },
    data: {
      fullName: fullName || existing.fullName,
      email: email || existing.email,
      role: role || existing.role,
      isActive: isActive !== undefined ? (isActive !== false && isActive !== "false") : existing.isActive,
    },
    select: { id: true, username: true, email: true, fullName: true, role: true, isActive: true },
  });
  return success(res, user, "User berhasil diperbarui");
});

export const deleteUser = asyncHandler(async (req: AuthRequest, res: Response) => {
  const id = parseInt(String(req.params.id));
  if (id === req.user!.userId) return badRequest(res, "Tidak bisa menghapus akun sendiri");

  const existing = await prisma.user.findUnique({ where: { id } });
  if (!existing) return notFound(res, "User");

  await prisma.user.delete({ where: { id } });
  return success(res, null, "User berhasil dihapus");
});

// ════════════════════════════════════════════════════════════
//  PAGE VIEW TRACKING
// ════════════════════════════════════════════════════════════

export const trackPageView = asyncHandler(async (req: Request, res: Response) => {
  const { path } = req.body;
  if (!path) return badRequest(res, "Path wajib diisi");

  await prisma.pageView.create({
    data: {
      path,
      ipAddress: req.ip?.slice(0, 45),
      userAgent: req.headers["user-agent"]?.slice(0, 500),
    },
  });
  return success(res, null, "OK");
});

// ════════════════════════════════════════════════════════════
//  ACTIVITY LOG
// ════════════════════════════════════════════════════════════

export const getActivityLog = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit } = req.query;
  const total = await prisma.activityLog.count();
  const pg    = paginate(page, limit, total);

  const items = await prisma.activityLog.findMany({
    orderBy: { createdAt: "desc" },
    skip: pg.skip, take: pg.limit,
    include: { user: { select: { fullName: true, username: true } } },
  });
  return success(res, { items, pagination: pg });
});
