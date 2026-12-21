import { NextRequest } from "next/server";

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
