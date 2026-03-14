import { Router } from "express";
import { authenticate, authorize } from "../middleware/auth";
import { uploadSingle, uploadMultiple } from "../middleware/upload";
import { validate } from "../middleware/validate";
import { loginSchema, newsSchema, announcementSchema, menuSchema, linkSchema, userSchema, changePasswordSchema } from "../middleware/schemas";

// Controllers
import { login, refreshToken, logout, getMe, changePassword } from "../controllers/auth.controller";
import {
  getNews, getNewsBySlug, createNews, updateNews, deleteNews,
  toggleNewsStatus, getNewsCategories,
} from "../controllers/news.controller";
import {
  getAnnouncements, getAnnouncementById, createAnnouncement,
  updateAnnouncement, deleteAnnouncement, toggleAnnouncementStatus,
} from "../controllers/announcement.controller";
import {
  getMedia, getMediaById, uploadSingleMedia, uploadMultipleMedia,
  updateMedia, deleteMedia, bulkDeleteMedia, getMediaStats,
} from "../controllers/media.controller";
import {
  getMenuTree, getMenusFlat, createMenu, updateMenu,
  deleteMenu, toggleMenuVisibility, reorderMenus,
} from "../controllers/menu.controller";
import {
  getLinks, createLink, updateLink, deleteLink, trackLinkClick,
  getStudyPrograms, getStudyProgramBySlug, updateStudyProgram,
  getSettings, updateSettings,
  getGallery, createGallery, deleteGallery,
  getDashboardStats,
  getUsers, createUser, updateUser, deleteUser,
  trackPageView, getActivityLog,
} from "../controllers/misc.controller";
import { submitContact, getContactMessages, markContactRead } from "../controllers/contact.controller";

const router = Router();

// ── Health check ──────────────────────────────────────────────────────────────
router.get("/health", (_req, res) => {
  res.json({
    success: true,
    message: "FTIK UNISMU API is running",
    timestamp: new Date().toISOString(),
    version: "1.0.0",
  });
});

// ── AUTH ─────────────────────────────────────────────────────────────────────
router.post("/auth/login",           validate(loginSchema), login);
router.post("/auth/refresh",         refreshToken);
router.post("/auth/logout",          authenticate, logout);
router.get ("/auth/me",              authenticate, getMe);
router.put ("/auth/change-password", authenticate, validate(changePasswordSchema), changePassword);

// ── PUBLIC: NEWS ─────────────────────────────────────────────────────────────
router.get("/news",              getNews);
router.get("/news/categories",   getNewsCategories);
router.get("/news/:slug",        getNewsBySlug);

// ── PUBLIC: ANNOUNCEMENTS ────────────────────────────────────────────────────
router.get("/announcements",     getAnnouncements);
router.get("/announcements/:id", getAnnouncementById);

// ── PUBLIC: MENUS ─────────────────────────────────────────────────────────────
router.get("/menus",             getMenuTree);

// ── PUBLIC: STUDY PROGRAMS ──────────────────────────────────────────────────
router.get("/study-programs",           getStudyPrograms);
router.get("/study-programs/:slug",     getStudyProgramBySlug);

// ── PUBLIC: GALLERY ──────────────────────────────────────────────────────────
router.get("/gallery",           getGallery);

// ── PUBLIC: SETTINGS (read-only) ────────────────────────────────────────────
router.get("/settings",          getSettings);

// ── PUBLIC: EXTERNAL LINKS ──────────────────────────────────────────────────
router.get ("/links",            getLinks);
router.post("/links/:id/click",  trackLinkClick);

// ── PUBLIC: PAGE VIEW TRACKING ───────────────────────────────────────────────
router.post("/track",            trackPageView);

// ── PUBLIC: CONTACT FORM ─────────────────────────────────────────────────────
router.post("/contact",          submitContact);

// ══════════════════════════════════════════════════════════════════════════════
//  ADMIN ROUTES  (require authentication)
// ══════════════════════════════════════════════════════════════════════════════

// Dashboard
router.get("/admin/dashboard",   authenticate, authorize("SUPERADMIN", "ADMIN"), getDashboardStats);

// Admin: News
router.post  ("/admin/news",          authenticate, authorize("SUPERADMIN", "ADMIN", "EDITOR"), uploadSingle("thumbnail"), validate(newsSchema), createNews);
router.put   ("/admin/news/:id",      authenticate, authorize("SUPERADMIN", "ADMIN", "EDITOR"), uploadSingle("thumbnail"), updateNews);
router.delete("/admin/news/:id",      authenticate, authorize("SUPERADMIN", "ADMIN"),            deleteNews);
router.patch ("/admin/news/:id/status", authenticate, authorize("SUPERADMIN", "ADMIN"),          toggleNewsStatus);

// Admin: Announcements
router.post  ("/admin/announcements",           authenticate, authorize("SUPERADMIN", "ADMIN", "EDITOR"), uploadSingle("attachment"), validate(announcementSchema), createAnnouncement);
router.put   ("/admin/announcements/:id",       authenticate, authorize("SUPERADMIN", "ADMIN", "EDITOR"), uploadSingle("attachment"), updateAnnouncement);
router.delete("/admin/announcements/:id",       authenticate, authorize("SUPERADMIN", "ADMIN"),            deleteAnnouncement);
router.patch ("/admin/announcements/:id/status",authenticate, authorize("SUPERADMIN", "ADMIN"),            toggleAnnouncementStatus);

// Admin: Media
router.get   ("/admin/media",                   authenticate, getMedia);
router.get   ("/admin/media/stats",             authenticate, getMediaStats);
router.get   ("/admin/media/:id",               authenticate, getMediaById);
router.post  ("/admin/media/upload",            authenticate, uploadSingle("file"),  uploadSingleMedia);
router.post  ("/admin/media/upload-multiple",   authenticate, uploadMultiple("files", 20), uploadMultipleMedia);
router.put   ("/admin/media/:id",               authenticate, updateMedia);
router.delete("/admin/media/:id",               authenticate, authorize("SUPERADMIN", "ADMIN"), deleteMedia);
router.delete("/admin/media/bulk",              authenticate, authorize("SUPERADMIN", "ADMIN"), bulkDeleteMedia);

// Admin: Menus
router.get   ("/admin/menus",                   authenticate, getMenusFlat);
router.post  ("/admin/menus",                   authenticate, authorize("SUPERADMIN", "ADMIN"), validate(menuSchema), createMenu);
router.put   ("/admin/menus/:id",               authenticate, authorize("SUPERADMIN", "ADMIN"), updateMenu);
router.delete("/admin/menus/:id",               authenticate, authorize("SUPERADMIN", "ADMIN"), deleteMenu);
router.patch ("/admin/menus/:id/toggle",        authenticate, authorize("SUPERADMIN", "ADMIN"), toggleMenuVisibility);
router.patch ("/admin/menus/reorder",           authenticate, authorize("SUPERADMIN", "ADMIN"), reorderMenus);

// Admin: External Links
router.post  ("/admin/links",                   authenticate, authorize("SUPERADMIN", "ADMIN"), validate(linkSchema), createLink);
router.put   ("/admin/links/:id",               authenticate, authorize("SUPERADMIN", "ADMIN"), updateLink);
router.delete("/admin/links/:id",               authenticate, authorize("SUPERADMIN", "ADMIN"), deleteLink);

// Admin: Study Programs
router.put   ("/admin/study-programs/:id",      authenticate, authorize("SUPERADMIN", "ADMIN"), updateStudyProgram);

// Admin: Gallery
router.post  ("/admin/gallery",                 authenticate, authorize("SUPERADMIN", "ADMIN"), uploadSingle("image"), createGallery);
router.delete("/admin/gallery/:id",             authenticate, authorize("SUPERADMIN", "ADMIN"), deleteGallery);

// Admin: Settings
router.put   ("/admin/settings",                authenticate, authorize("SUPERADMIN", "ADMIN"), updateSettings);

// Admin: Users
router.get   ("/admin/users",                   authenticate, authorize("SUPERADMIN"), getUsers);
router.post  ("/admin/users",                   authenticate, authorize("SUPERADMIN"), validate(userSchema), createUser);
router.put   ("/admin/users/:id",               authenticate, authorize("SUPERADMIN"), updateUser);
router.delete("/admin/users/:id",               authenticate, authorize("SUPERADMIN"), deleteUser);

// Admin: Activity Log
router.get   ("/admin/activity-log",            authenticate, authorize("SUPERADMIN", "ADMIN"), getActivityLog);

// Admin: Contact Messages
router.get   ("/admin/contact-messages",          authenticate, authorize("SUPERADMIN", "ADMIN"), getContactMessages);
router.patch ("/admin/contact-messages/:id/read", authenticate, authorize("SUPERADMIN", "ADMIN"), markContactRead);

export default router;
