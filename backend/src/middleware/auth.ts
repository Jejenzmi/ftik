import { Request, Response, NextFunction } from "express";
import { verifyAccessToken, JwtPayload } from "../utils/jwt";
import { unauthorized, forbidden } from "../utils/helpers";

export interface AuthRequest extends Request {
  user?: JwtPayload;
}

export const authenticate = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith("Bearer ")
    ? authHeader.slice(7)
    : req.cookies?.accessToken;

  if (!token) {
    unauthorized(res, "Token tidak ditemukan. Silakan login kembali.");
    return;
  }

  try {
    req.user = verifyAccessToken(token);
    next();
  } catch {
    unauthorized(res, "Token tidak valid atau sudah kedaluwarsa.");
  }
};

export const authorize = (...roles: string[]) =>
  (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      unauthorized(res);
      return;
    }
    if (!roles.includes(req.user.role)) {
      forbidden(res, "Anda tidak memiliki izin untuk tindakan ini.");
      return;
    }
    next();
  };

// Optional auth – doesn't fail if no token
export const optionalAuth = (
  req: AuthRequest,
  _res: Response,
  next: NextFunction
): void => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null;
  if (token) {
    try { req.user = verifyAccessToken(token); } catch { /* ignore */ }
  }
  next();
};
