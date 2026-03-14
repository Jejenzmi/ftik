import { z } from "zod";

export const loginSchema = z.object({
  username: z.string().min(3, "Username minimal 3 karakter").max(50),
  password: z.string().min(6, "Password minimal 6 karakter"),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Password lama wajib diisi"),
  newPassword: z.string()
    .min(8, "Password baru minimal 8 karakter")
    .regex(/[A-Z]/, "Harus ada huruf kapital")
    .regex(/[0-9]/, "Harus ada angka")
    .regex(/[^A-Za-z0-9]/, "Harus ada karakter spesial"),
});

export const newsSchema = z.object({
  title:      z.string().min(5,  "Judul minimal 5 karakter").max(500),
  titleEn:    z.string().max(500).optional(),
  excerpt:    z.string().max(600).optional(),
  excerptEn:  z.string().max(600).optional(),
  content:    z.string().min(10, "Konten minimal 10 karakter").optional(),
  contentEn:  z.string().optional(),
  category:   z.string().min(1,  "Kategori wajib diisi"),
  status:     z.enum(["DRAFT", "PUBLISH", "ARCHIVED"]).optional(),
  featured:   z.string().optional(),
  tags:       z.string().optional(),
});

export const announcementSchema = z.object({
  title:     z.string().min(5, "Judul minimal 5 karakter").max(500),
  titleEn:   z.string().max(500).optional(),
  content:   z.string().min(10, "Konten minimal 10 karakter"),
  contentEn: z.string().optional(),
  category:  z.string().min(1, "Kategori wajib diisi"),
  priority:  z.enum(["HIGH", "NORMAL", "LOW"]).default("NORMAL"),
  status:    z.enum(["ACTIVE", "INACTIVE"]).default("ACTIVE"),
  startDate: z.string().optional(),
  endDate:   z.string().optional(),
}).refine((d) => {
  if (d.startDate && d.endDate) {
    return new Date(d.startDate) <= new Date(d.endDate);
  }
  return true;
}, { message: "Tanggal akhir harus setelah tanggal mulai", path: ["endDate"] });

export const menuSchema = z.object({
  label:     z.string().min(1, "Label wajib diisi").max(100),
  labelEn:   z.string().max(100).optional(),
  href:      z.string().min(1, "URL wajib diisi"),
  icon:      z.string().max(10).optional(),
  target:    z.enum(["_self", "_blank"]).optional().default("_self"),
  parentId:  z.number().nullable().optional(),
  sortOrder: z.number().int().min(0).optional().default(0),
  isVisible: z.boolean().optional().default(true),
});

export const linkSchema = z.object({
  title:       z.string().min(1, "Judul wajib diisi").max(200),
  url:         z.string().url("URL tidak valid"),
  description: z.string().max(500).optional(),
  icon:        z.string().max(10).optional(),
  category:    z.string().optional(),
  sortOrder:   z.number().int().min(0).optional().default(0),
  isActive:    z.boolean().optional().default(true),
  openNewTab:  z.boolean().optional().default(true),
});

export const userSchema = z.object({
  username: z.string().min(3).max(50).regex(/^[a-zA-Z0-9_]+$/, "Hanya huruf, angka, underscore"),
  email:    z.string().email("Email tidak valid"),
  password: z.string().min(8).regex(/[A-Z]/).regex(/[0-9]/).optional(),
  fullName: z.string().min(2).max(100),
  role:     z.enum(["SUPERADMIN", "ADMIN", "EDITOR"]),
  isActive: z.boolean().optional().default(true),
});

export const settingsSchema = z.record(z.string(), z.string());
