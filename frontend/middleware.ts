import { NextRequest, NextResponse } from "next/server";

const ADMIN_LOGIN_PATH = "/admin/login";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Only protect /admin routes (except login page itself)
  if (!pathname.startsWith("/admin") || pathname === ADMIN_LOGIN_PATH) {
    return NextResponse.next();
  }

  // Check for access token in cookies or Authorization header
  // The access token is stored in localStorage (not accessible from middleware)
  // but the refresh token is in an httpOnly cookie — check for it
  const refreshToken = request.cookies.get("refreshToken")?.value;
  const authHeader   = request.headers.get("authorization");
  const hasToken     = !!refreshToken || !!authHeader;

  // If no token at all, redirect to login
  // Note: Full JWT verification happens in the backend on every API call
  // This middleware just blocks completely unauthenticated requests
  if (!hasToken) {
    const loginUrl = new URL(ADMIN_LOGIN_PATH, request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Add security headers to all admin responses
  const response = NextResponse.next();
  response.headers.set("X-Frame-Options",        "DENY");
  response.headers.set("X-Content-Type-Options",  "nosniff");
  response.headers.set("Referrer-Policy",         "strict-origin-when-cross-origin");
  response.headers.set("Cache-Control",           "no-store, no-cache, must-revalidate");
  return response;
}

export const config = {
  matcher: [
    "/admin/:path*",
  ],
};
