import type { Metadata } from "next";
import { getServerSiteSettings } from "@/lib/siteSettingsServer";
import { AboutContent } from "./AboutContent";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getServerSiteSettings();
  return {
    title: "About & Contact",
    description: `Our story, house rules, directions and contact details for ${site.hotel_name} at ${site.location_label}.`,
  };
}

export default async function AboutPage() {
  const site = await getServerSiteSettings();
  return <AboutContent initialSettings={site} />;
}
