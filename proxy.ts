// proxy.ts: runs before every page (not /api). Keeps guests out of /admin.
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const STAFF_ROLES = ["staff", "admin"];
// Optional. Example: admin.Demoriverside.com
// When set, /admin only works on this host, and that host only shows /admin.
const ADMIN_HOST = process.env.ADMIN_HOST;

const redirectTo = (path: string, request: NextRequest) =>
  NextResponse.redirect(new URL(path, request.url));

async function readPayload(token: string | undefined) {
  const secret = process.env.ACCESS_TOKEN_SECRET;
  if (!token || !secret) return null; // no token or no secret: treat as logged out
  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(secret));
    return payload;
  } catch {
    return null;
  }
}

export default async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const host = request.nextUrl.hostname.toLowerCase();
  const payload = await readPayload(request.cookies.get("access_token")?.value);

  if (payload?.is_banned) return redirectTo("/banned", request);

  const isAdminPath = pathname === "/admin" || pathname.startsWith("/admin/");

  if (ADMIN_HOST) {
    const onAdminHost = host === ADMIN_HOST;
    if (onAdminHost && !isAdminPath) return redirectTo("/admin", request);
    if (!onAdminHost && isAdminPath) return new NextResponse("Not found", { status: 404 });
  }

  if (isAdminPath) {
    const isStaff = typeof payload?.role === "string" && STAFF_ROLES.includes(payload.role);
    const isLogin = pathname === "/admin/login";
    if (!isStaff && !isLogin) return redirectTo(`/admin/login?next=${encodeURIComponent(pathname)}`, request);
    if (isStaff && isLogin) return redirectTo("/admin", request);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|icon.png|robots.txt|sitemap.xml|banned).*)"],
};