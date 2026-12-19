import { cacheLife } from "next/cache";
import type { PublicSettings } from "./api";
import { DEFAULT_SITE_SETTINGS } from "./siteSettings";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

/** Cached server-side settings fetch for metadata. Falls back to defaults. */
export async function getServerSiteSettings(): Promise<PublicSettings> {
  "use cache";
  cacheLife("hours");
  try {
    const res = await fetch(`${API_URL}/settings/public`);
    if (!res.ok) return DEFAULT_SITE_SETTINGS;
    const data = (await res.json()) as Partial<PublicSettings>;
    return { ...DEFAULT_SITE_SETTINGS, ...data };
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}
