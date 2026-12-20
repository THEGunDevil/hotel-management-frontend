// One place that talks to the backend. Every API call goes through request().
export const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

// Single in-flight refresh promise to prevent concurrent duplicate refreshes.
let refreshPromise: Promise<boolean> | null = null;
async function refreshAccessToken(): Promise<boolean> {
  if (refreshPromise) return refreshPromise;
  refreshPromise = (async () => {
    try {
      const res = await fetch(`${BASE}/auth/refresh`, {
        method: "POST",
        credentials: "include",
      });
      return res.ok;
    } catch {
      return false;
    } finally {
      refreshPromise = null;
    }
  })();
  return refreshPromise;
}

export class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
    this.name = "ApiError";
  }
}

export type Params = Record<string, string | number | undefined>;

const fallback = (status: number) =>
  status === 401 ? "Please log in again."
  : status === 403 ? "You are not allowed to do this."
  : status === 404 ? "We could not find what you asked for."
  : status === 409 ? "This clashes with something that already exists."
  : status >= 500 ? "The server had a problem. Please try again."
  : "Something went wrong. Please try again.";

export async function request<T>(path: string, opts: { method?: string; body?: unknown; params?: Params } = {}): Promise<T> {
  const query = new URLSearchParams();
  for (const [k, v] of Object.entries(opts.params ?? {})) if (v !== undefined) query.set(k, String(v));
  const url = `${BASE}${path}${query.size ? `?${query}` : ""}`;

  const doFetch = async (): Promise<Response> => {
    try {
      return await fetch(url, {
        method: opts.method ?? "GET",
        credentials: "include", // sends the login cookie
        headers: opts.body !== undefined ? { "Content-Type": "application/json" } : undefined,
        body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
      });
    } catch {
      throw new ApiError("Could not reach the server. Check your internet and try again.", 0);
    }
  };

  let res = await doFetch();

  // Transparent refresh on 401: refresh once, retry once, then redirect to login.
  if (res.status === 401 && !path.startsWith("/auth/")) {
    const ok = await refreshAccessToken();
    if (ok) {
      res = await doFetch();
    } else if (typeof window !== "undefined") {
      window.location.href = "/admin/login";
    }
  }

  if (!res.ok) {
    const data = (await res.json().catch(() => null)) as { error?: string } | null;
    // Banned user: redirect to /banned instead of a generic error.
    if (res.status === 403 && data?.error && /banned|suspended/i.test(data.error)) {
      if (typeof window !== "undefined") window.location.href = "/banned";
    }
    throw new ApiError(data?.error ?? fallback(res.status), res.status);
  }
  return res.status === 204 ? (undefined as T) : ((await res.json()) as T);
}

// Asks the backend for a CSV file and saves it in the browser.
// The backend applies the filters and role checks, then sends every matching row.
export async function downloadCsv(path: string, params: Params = {}, filename = "export.csv"): Promise<void> {
  const query = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== "") query.set(k, String(v));
  const url = `${BASE}${path}${query.size ? `?${query}` : ""}`;

  let res: Response;
  try {
    res = await fetch(url, { method: "GET", credentials: "include" });
  } catch {
    throw new ApiError("Could not reach the server. Check your internet and try again.", 0);
  }
  if (!res.ok) {
    const data = (await res.json().catch(() => null)) as { error?: string } | null;
    throw new ApiError(data?.error ?? fallback(res.status), res.status);
  }
  const blob = await res.blob();
  const link = document.createElement("a");
  const objectUrl = URL.createObjectURL(blob);
  link.href = objectUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(objectUrl);
}