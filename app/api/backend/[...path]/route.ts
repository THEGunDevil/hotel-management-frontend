import { NextRequest } from "next/server";
import { createHmac } from "node:crypto";
import { isIP } from "node:net";

const upstream = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
type Context = { params: Promise<{ path: string[] }> };

async function forward(request: NextRequest, { params }: Context) {
  const { path } = await params;
  if (path.some((part) => part === "." || part === ".." || /[\\/]/.test(part))) {
    return new Response(null, { status: 400 });
  }
  // Reject cross-site browser mutations before forwarding credentials.
  const origin = request.headers.get("origin");
  if (!["GET", "HEAD"].includes(request.method) && origin && origin !== request.nextUrl.origin) {
    return new Response(null, { status: 403 });
  }
  const url = `${upstream.replace(/\/$/, "")}/${path.map(encodeURIComponent).join("/")}${request.nextUrl.search}`;
  const headers = new Headers();
  // Vercel overwrites this header at its edge. Sign it so direct API callers
  // cannot impersonate visitors by supplying their own forwarding headers.
  if (process.env.VERCEL === "1") {
    const ip = request.headers.get("x-vercel-forwarded-for")?.trim() ?? "";
    const secret = process.env.RATE_LIMIT_PROXY_SECRET ?? "";
    if (!isIP(ip) || Buffer.byteLength(secret) < 32) {
      return Response.json({ error: "Rate limiting is not configured." }, { status: 503 });
    }
    const timestamp = Math.floor(Date.now() / 1000).toString();
    const signature = createHmac("sha256", secret).update(timestamp + "." + ip).digest("hex");
    headers.set("x-rate-limit-ip", ip);
    headers.set("x-rate-limit-timestamp", timestamp);
    headers.set("x-rate-limit-signature", signature);
  }
  for (const name of ["content-type", "accept", "authorization"]) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }
  const cookies = ["access_token", "refresh_token"].flatMap((name) => {
    const value = request.cookies.get(name)?.value;
    return value ? [`${name}=${value}`] : [];
  });
  if (cookies.length) headers.set("cookie", cookies.join("; "));
  try {
    const response = await fetch(url, {
      method: request.method, headers, cache: "no-store", redirect: "manual",
      body: ["GET", "HEAD"].includes(request.method) ? undefined : await request.arrayBuffer(),
    });
    const out = new Headers({ "cache-control": "no-store" });
    for (const name of ["content-type", "content-disposition", "location"]) {
      const value = response.headers.get(name);
      if (value) out.set(name, value);
    }
    for (const cookie of response.headers.getSetCookie()) out.append("set-cookie", cookie);
    return new Response(response.body, { status: response.status, headers: out });
  } catch {
    return Response.json({ error: "Could not reach the server." }, { status: 502 });
  }
}

export { forward as GET, forward as POST, forward as PUT, forward as PATCH, forward as DELETE, forward as HEAD };
