import { Request, Response } from "express";
import prisma from "../utils/prisma";
import {
  success, created, notFound, badRequest, asyncHandler,
} from "../utils/helpers";
import { AuthRequest } from "../middleware/auth";

// GET /api/menus  (public – returns full tree)
export const getMenuTree = asyncHandler(async (_req: Request, res: Response) => {
  const all = await prisma.menu.findMany({
    where: { isVisible: true },
    orderBy: [{ parentId: "asc" }, { sortOrder: "asc" }],
  });

  // Build tree
  const map = new Map(all.map(m => [m.id, { ...m, children: [] as typeof all }]));
  const roots: (typeof all[0] & { children: typeof all })[] = [];

  for (const m of all) {
    if (m.parentId) {
      const parent = map.get(m.parentId);
      if (parent) (parent as { children: typeof all }).children.push(m);
    } else {
      roots.push(map.get(m.id) as typeof roots[0]);
    }
  }

  return success(res, roots);
});

// GET /api/admin/menus  (admin – flat list)
export const getMenusFlat = asyncHandler(async (_req: Request, res: Response) => {
  const items = await prisma.menu.findMany({
    orderBy: [{ parentId: "asc" }, { sortOrder: "asc" }],
    include: { parent: { select: { id: true, label: true } } },
  });
  return success(res, items);
});

// POST /api/admin/menus
export const createMenu = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { label, labelEn, href, icon, parentId, sortOrder, target, isVisible } = req.body;

  if (!label || !href)
    return badRequest(res, "Label dan URL wajib diisi");

  // Validate parent exists
  if (parentId) {
    const parent = await prisma.menu.findUnique({ where: { id: parseInt(parentId) } });
    if (!parent) return notFound(res, "Menu parent");
  }

  const item = await prisma.menu.create({
    data: {
      label, labelEn: labelEn || null, href,
      icon: icon || null,
      parentId: parentId ? parseInt(parentId) : null,
      sortOrder: parseInt(sortOrder) || 0,
      target: target || "_self",
      isVisible: isVisible !== false && isVisible !== "false",
    },
  });

  await prisma.activityLog.create({
    data: {
      userId: req.user!.userId, action: "CREATE",
      entity: "menus", entityId: item.id,
      description: `Menu baru ditambahkan: "${label}"`,
      ipAddress: req.ip?.slice(0, 45) ?? null,
    },
  });

  return created(res, item, "Menu berhasil ditambahkan");
});

// PUT /api/admin/menus/:id
export const updateMenu = asyncHandler(async (req: AuthRequest, res: Response) => {
  const id = parseInt(String(req.params.id));
  const existing = await prisma.menu.findUnique({ where: { id } });
  if (!existing) return notFound(res, "Menu");

  // Prevent circular reference
  if (req.body.parentId && parseInt(req.body.parentId) === id)
    return badRequest(res, "Menu tidak bisa menjadi parent dari dirinya sendiri");

  const { label, labelEn, href, icon, parentId, sortOrder, target, isVisible } = req.body;

  const item = await prisma.menu.update({
    where: { id },
    data: {
      label:      label      || existing.label,
      labelEn:    labelEn    ?? existing.labelEn,
      href:       href       || existing.href,
      icon:       icon       ?? existing.icon,
      parentId:   parentId !== undefined ? (parentId ? parseInt(parentId) : null) : existing.parentId,
      sortOrder:  sortOrder  !== undefined ? parseInt(sortOrder) : existing.sortOrder,
      target:     target     || existing.target,
      isVisible:  isVisible  !== undefined ? (isVisible !== false && isVisible !== "false") : existing.isVisible,
    },
  });

  return success(res, item, "Menu berhasil diperbarui");
});

// DELETE /api/admin/menus/:id
export const deleteMenu = asyncHandler(async (req: AuthRequest, res: Response) => {
  const id = parseInt(String(req.params.id));
  const existing = await prisma.menu.findUnique({ where: { id } });
  if (!existing) return notFound(res, "Menu");

  // Cascade: remove children too
  await prisma.menu.deleteMany({ where: { parentId: id } });
  await prisma.menu.delete({ where: { id } });

  return success(res, null, "Menu dan sub-menu berhasil dihapus");
});

// PATCH /api/admin/menus/:id/toggle
export const toggleMenuVisibility = asyncHandler(async (req: AuthRequest, res: Response) => {
  const id = parseInt(String(req.params.id));
  const existing = await prisma.menu.findUnique({ where: { id } });
  if (!existing) return notFound(res, "Menu");

  const item = await prisma.menu.update({
    where: { id }, data: { isVisible: !existing.isVisible },
  });
  return success(res, item, `Visibilitas menu ${item.isVisible ? "diaktifkan" : "disembunyikan"}`);
});

// PATCH /api/admin/menus/reorder  — accepts [{id, sortOrder}]
export const reorderMenus = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { items } = req.body as { items: { id: number; sortOrder: number }[] };
  if (!items?.length) return badRequest(res, "Data reorder tidak valid");

  await Promise.all(
    items.map(({ id, sortOrder }) =>
      prisma.menu.update({ where: { id }, data: { sortOrder } })
    )
  );

  return success(res, null, "Urutan menu berhasil diperbarui");
});
