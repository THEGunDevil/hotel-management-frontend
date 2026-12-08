import type { MetadataRoute } from "next";

const SITE_URL = "https://typerush.dpdns.org";
const PAGES: { path: string; lastModified?: string }[] = [
  { path: "" },
  { path: "/about" },
  { path: "/privacy-policy", lastModified: "2026-12-06" },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map(({ path, lastModified }) => ({
    url: `${SITE_URL}${path}`,
    ...(lastModified ? { lastModified: new Date(lastModified) } : {}),
  }));
}