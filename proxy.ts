// proxy.ts: runs before every page (not /api). Keeps guests out of /admin.
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const STAFF_ROLES = ["staff", "admin"];
// Optional. Example: admin.Demoriverside.com
// When set, /admin only works on this host, and that host only shows /admin.
const ADMIN_HOST = process.env.ADMIN_HOST;
const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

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

  let accessToken = request.cookies.get("access_token")?.value;
  const refreshToken = request.cookies.get("refresh_token")?.value;
  let payload = await readPayload(accessToken);

  // Transparent refresh: if the access token is missing/expired but a refresh
  // token exists, call /auth/refresh once and continue with the new cookie.
  let refreshedCookies: string[] = [];
  if (!payload && refreshToken) {
    try {
      const res = await fetch(`${API_BASE}/auth/refresh`, {
        method: "POST",
        headers: { Cookie: `refresh_token=${refreshToken}` },
      });
      if (res.ok) {
        refreshedCookies = res.headers.getSetCookie?.() ?? [];
        const newAccess = refreshedCookies
          .find((c) => c.startsWith("access_token="))
          ?.split(";")[0]
          ?.split("=")
          .slice(1)
          .join("=");
        payload = await readPayload(newAccess);
        accessToken = newAccess;
      }
    } catch {
      // ignore; treat as logged out
    }
  }

  if (payload?.is_banned) {
    const res = redirectTo("/banned", request);
    for (const c of refreshedCookies) res.headers.append("Set-Cookie", c);
    return res;
  }

  const isAdminPath = pathname === "/admin" || pathname.startsWith("/admin/");

  if (ADMIN_HOST) {
    const onAdminHost = host === ADMIN_HOST;
    if (onAdminHost && !isAdminPath) {
      const res = redirectTo("/admin", request);
      for (const c of refreshedCookies) res.headers.append("Set-Cookie", c);
      return res;
    }
    if (!onAdminHost && isAdminPath) return new NextResponse("Not found", { status: 404 });
  }

  if (isAdminPath) {
    const isStaff = typeof payload?.role === "string" && STAFF_ROLES.includes(payload.role);
    const isLogin = pathname === "/admin/login";
    if (!isStaff && !isLogin) {
      const res = redirectTo(`/admin/login?next=${encodeURIComponent(pathname)}`, request);
      for (const c of refreshedCookies) res.headers.append("Set-Cookie", c);
      return res;
    }
    if (isStaff && isLogin) {
      const res = redirectTo("/admin", request);
      for (const c of refreshedCookies) res.headers.append("Set-Cookie", c);
      return res;
    }
  }

  const res = NextResponse.next();
  for (const c of refreshedCookies) res.headers.append("Set-Cookie", c);
  return res;
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|icon.png|robots.txt|sitemap.xml|banned).*)"],
};