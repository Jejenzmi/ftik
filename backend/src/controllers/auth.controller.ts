import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import prisma from "../utils/prisma";
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  getRefreshExpiry,
} from "../utils/jwt";
import {
  success,
  error,
  unauthorized,
  badRequest,
  asyncHandler,
} from "../utils/helpers";
import { AuthRequest } from "../middleware/auth";

// POST /api/auth/login
export const login = asyncHandler(async (req: Request, res: Response) => {
  const { username, password } = req.body;

  if (!username || !password)
    return badRequest(res, "Username dan password wajib diisi");

  const user = await prisma.user.findFirst({
    where: {
      OR: [{ username }, { email: username }],
      isActive: true,
    },
  });

  if (!user) return unauthorized(res, "Username atau password salah");

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return unauthorized(res, "Username atau password salah");

  // Update last login
  await prisma.user.update({
    where: { id: user.id },
    data: { lastLogin: new Date() },
  });

  const payload = { userId: user.id, role: user.role, email: user.email };
  const accessToken  = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);

  // Save refresh token to DB
  await prisma.refreshToken.create({
    data: {
      token: refreshToken,
      userId: user.id,
      expiresAt: getRefreshExpiry(),
    },
  });

  // Log activity
  await prisma.activityLog.create({
    data: {
      userId: user.id,
      action: "LOGIN",
      entity: "users",
      entityId: user.id,
      description: `User ${user.username} berhasil login`,
      ipAddress: req.ip,
    },
  });

  // Set refresh token as httpOnly cookie
  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });

  return success(res, {
    accessToken,
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      avatar: user.avatar,
    },
  }, "Login berhasil");
});

// POST /api/auth/refresh
export const refreshToken = asyncHandler(async (req: Request, res: Response) => {
  const token = req.cookies?.refreshToken || req.body.refreshToken;
  if (!token) return unauthorized(res, "Refresh token tidak ditemukan");

  // Check DB
  const stored = await prisma.refreshToken.findUnique({ where: { token } });
  if (!stored || stored.expiresAt < new Date()) {
    await prisma.refreshToken.deleteMany({ where: { token } });
    return unauthorized(res, "Refresh token tidak valid atau sudah kedaluwarsa");
  }

  let payload;
  try {
    payload = verifyRefreshToken(token);
  } catch {
    return unauthorized(res, "Refresh token tidak valid");
  }

  const user = await prisma.user.findUnique({ where: { id: payload.userId } });
  if (!user || !user.isActive) return unauthorized(res, "Akun tidak aktif");

  // Rotate tokens
  await prisma.refreshToken.delete({ where: { token } });

  const newPayload = { userId: user.id, role: user.role, email: user.email };
  const newAccessToken  = signAccessToken(newPayload);
  const newRefreshToken = signRefreshToken(newPayload);

  await prisma.refreshToken.create({
    data: {
      token: newRefreshToken,
      userId: user.id,
      expiresAt: getRefreshExpiry(),
    },
  });

  res.cookie("refreshToken", newRefreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  return success(res, { accessToken: newAccessToken }, "Token diperbarui");
});

// POST /api/auth/logout
export const logout = asyncHandler(async (req: AuthRequest, res: Response) => {
  const token = req.cookies?.refreshToken || req.body.refreshToken;

  if (token) {
    await prisma.refreshToken.deleteMany({ where: { token } });
  }

  if (req.user) {
    await prisma.activityLog.create({
      data: {
        userId: req.user.userId,
        action: "LOGOUT",
        entity: "users",
        entityId: req.user.userId,
        description: `User logout`,
        ipAddress: req.ip,
      },
    });
  }

  res.clearCookie("refreshToken");
  return success(res, null, "Logout berhasil");
});

// GET /api/auth/me
export const getMe = asyncHandler(async (req: AuthRequest, res: Response) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user!.userId },
    select: {
      id: true, username: true, email: true,
      fullName: true, role: true, avatar: true,
      isActive: true, lastLogin: true, createdAt: true,
    },
  });
  if (!user) return error(res, "User tidak ditemukan", 404);
  return success(res, user);
});

// PUT /api/auth/change-password
export const changePassword = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword)
    return badRequest(res, "Password lama dan baru wajib diisi");
  if (newPassword.length < 8)
    return badRequest(res, "Password baru minimal 8 karakter");

  const user = await prisma.user.findUnique({ where: { id: req.user!.userId } });
  if (!user) return error(res, "User tidak ditemukan", 404);

  const valid = await bcrypt.compare(currentPassword, user.password);
  if (!valid) return badRequest(res, "Password lama tidak sesuai");

  const hashed = await bcrypt.hash(newPassword, 12);
  await prisma.user.update({ where: { id: user.id }, data: { password: hashed } });

  // Invalidate all refresh tokens
  await prisma.refreshToken.deleteMany({ where: { userId: user.id } });

  await prisma.activityLog.create({
    data: {
      userId: user.id,
      action: "CHANGE_PASSWORD",
      entity: "users",
      entityId: user.id,
      description: "User mengubah password",
      ipAddress: req.ip,
    },
  });

  res.clearCookie("refreshToken");
  return success(res, null, "Password berhasil diubah. Silakan login kembali.");
});
