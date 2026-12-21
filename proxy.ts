import { NextRequest, NextResponse } from "next/server";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
const ADMIN_HOST = process.env.ADMIN_HOST?.toLowerCase();

export default async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isAdminPath = pathname === "/admin" || pathname.startsWith("/admin/");
  const redirect = (path: string) => NextResponse.redirect(new URL(path, request.url));
  if (ADMIN_HOST) {
    const onAdminHost = request.nextUrl.hostname.toLowerCase() === ADMIN_HOST;
    if (onAdminHost && !isAdminPath) return redirect("/admin");
    if (!onAdminHost && isAdminPath) return new NextResponse("Not found", { status: 404 });
  }
  if (!isAdminPath) return NextResponse.next();

  // The backend owns token verification and the current account role.
  // Cookies arrive on this origin through /api/backend.
  let cookie = ["access_token", "refresh_token"].flatMap((name) => {
    const value = request.cookies.get(name)?.value;
    return value ? [`${name}=${value}`] : [];
  }).join("; ");
  let refreshed: string[] = [];
  let staff = false;
  if (cookie) {
    try {
      const base = API_BASE.replace(/\/$/, "");
      let res = await fetch(`${base}/user/me`, {
        headers: { cookie }, cache: "no-store",
      });
      if (res.status === 401 && request.cookies.has("refresh_token")) {
        const renewal = await fetch(`${base}/auth/refresh`, {
          method: "POST", headers: { cookie }, cache: "no-store",
        });
        if (renewal.ok) {
          refreshed = renewal.headers.getSetCookie();
          cookie = refreshed.map((value) => value.split(";")[0]).join("; ");
          res = await fetch(`${base}/user/me`, { headers: { cookie }, cache: "no-store" });
        }
      }
      if (res.ok) {
        const data = await res.json();
        const role = (data.user ?? data).role;
        staff = role === "admin" || role === "staff";
      }
    } catch {
      // Fail closed if the authentication service is unavailable.
    }
  }
  const isLogin = pathname === "/admin/login";
  const response = !staff && !isLogin
    ? redirect(`/admin/login?next=${encodeURIComponent(pathname)}`)
    : staff && isLogin ? redirect("/admin") : NextResponse.next();
  for (const value of refreshed) response.headers.append("set-cookie", value);
  return response;
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|icon.png|robots.txt|sitemap.xml|banned).*)"],
};
