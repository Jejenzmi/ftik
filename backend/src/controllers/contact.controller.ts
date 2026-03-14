import { Request, Response } from "express";
import prisma from "../utils/prisma";
import { success, badRequest, asyncHandler } from "../utils/helpers";

// POST /api/contact
export const submitContact = asyncHandler(async (req: Request, res: Response) => {
  const { nama, email, phone, keperluan, pesan } = req.body;

  if (!nama?.trim() || !email?.trim() || !pesan?.trim()) {
    return badRequest(res, "Nama, email, dan pesan wajib diisi");
  }

  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return badRequest(res, "Format email tidak valid");
  }

  // Save to database as an activity log entry (guest contact, no userId)
  // Schema requires userId as Int — use system user id 1 (superadmin) as proxy
  try {
    await prisma.activityLog.create({
      data: {
        userId:      null,  // anonymous — contact from public form
        action:      "CONTACT",
        entity:      "contact_form",
        entityId:    null,
        description: `PESAN KONTAK dari ${nama} (${email})${keperluan ? ` | Keperluan: ${keperluan}` : ""} | Pesan: ${pesan.slice(0, 300)}`,
        ipAddress:   req.ip?.slice(0, 45) ?? null,
      },
    });
  } catch { /* non-critical — log store failure should not fail the response */ }

  // Also save as Setting with timestamp for admin visibility
  // We store contact messages as a JSON list in a special setting key
  try {
    const existing = await prisma.setting.findUnique({ where: { key: "contact_messages" } });
    const messages = existing ? JSON.parse(existing.value || "[]") : [];
    messages.unshift({
      id:        Date.now(),
      nama:      nama.trim(),
      email:     email.trim().toLowerCase(),
      phone:     phone?.trim() || null,
      keperluan: keperluan || null,
      pesan:     pesan.trim(),
      createdAt: new Date().toISOString(),
      read:      false,
    });
    // Keep max 100 messages
    const trimmed = messages.slice(0, 100);
    if (existing) {
      await prisma.setting.update({ where: { key: "contact_messages" }, data: { value: JSON.stringify(trimmed) } });
    } else {
      await prisma.setting.create({ data: { key: "contact_messages", value: JSON.stringify(trimmed), label: "Pesan Kontak", group: "system", type: "json" } });
    }
  } catch { /* non-critical */ }

  return success(res, null, "Pesan berhasil dikirim. Kami akan menghubungi Anda secepatnya.");
});

// GET /api/admin/contact-messages  (SUPERADMIN/ADMIN only)
export const getContactMessages = asyncHandler(async (req: Request, res: Response) => {
  const existing = await prisma.setting.findUnique({ where: { key: "contact_messages" } });
  const messages = existing ? JSON.parse(existing.value || "[]") : [];
  return success(res, messages);
});

// PATCH /api/admin/contact-messages/:id/read
export const markContactRead = asyncHandler(async (req: Request, res: Response) => {
  const id = parseInt(req.params.id);
  const existing = await prisma.setting.findUnique({ where: { key: "contact_messages" } });
  if (!existing) return success(res, null, "OK");
  const messages = JSON.parse(existing.value || "[]");
  const idx = messages.findIndex((m: { id: number }) => m.id === id);
  if (idx >= 0) messages[idx].read = true;
  await prisma.setting.update({ where: { key: "contact_messages" }, data: { value: JSON.stringify(messages) } });
  return success(res, null, "Ditandai sudah dibaca");
});
