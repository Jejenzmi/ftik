import multer from "multer";
import path from "path";
import fs from "fs";
import { Request } from "express";
import { v4 as uuidv4 } from "uuid";

// Ensure directories exist
const ensureDir = (dir: string) => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
};

const UPLOAD_BASE = process.env.UPLOAD_DIR || "uploads";

const storage = multer.diskStorage({
  destination: (req: Request, _file, cb) => {
    const folder = (req.query.folder as string) || "general";
    const dir = path.join(UPLOAD_BASE, folder);
    ensureDir(dir);
    cb(null, dir);
  },
  filename: (_req, file, cb) => {
    const ext  = path.extname(file.originalname).toLowerCase();
    const name = `${Date.now()}-${uuidv4().slice(0, 8)}${ext}`;
    cb(null, name);
  },
});

const fileFilter = (
  _req: Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback
) => {
  const allowed = [
    "image/jpeg", "image/png", "image/gif", "image/webp", "image/svg+xml",
    "video/mp4", "video/mpeg", "video/quicktime", "video/webm",
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.ms-excel",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "application/vnd.ms-powerpoint",
    "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  ];
  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`Tipe file tidak didukung: ${file.mimetype}`));
  }
};

const MAX_SIZE = parseInt(process.env.MAX_FILE_SIZE || "52428800", 10); // 50MB

export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_SIZE },
});

export const uploadSingle  = (field = "file") => upload.single(field);
export const uploadMultiple = (field = "files", max = 10) => upload.array(field, max);

// Media type detection
export const detectMediaType = (mime: string): "IMAGE" | "VIDEO" | "DOCUMENT" | "OTHER" => {
  if (mime.startsWith("image/"))  return "IMAGE";
  if (mime.startsWith("video/"))  return "VIDEO";
  if (mime.includes("pdf") || mime.includes("word") || mime.includes("excel") || mime.includes("sheet") || mime.includes("presentation")) return "DOCUMENT";
  return "OTHER";
};
