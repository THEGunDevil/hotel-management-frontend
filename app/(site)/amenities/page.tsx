import type { Metadata } from "next";
import { getServerSiteSettings } from "@/lib/siteSettingsServer";
import { AmenitiesContent } from "./AmenitiesContent";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getServerSiteSettings();
  return {
    title: "Amenities & Local Guide",
    description: `Breakfast, fibre Wi-Fi, hot water, generator backup and secure parking at ${site.hotel_name} — plus a local guide to ${site.location_label}.`,
  };
}

export default async function AmenitiesPage() {
  const site = await getServerSiteSettings();
  return <AmenitiesContent initialSettings={site} />;
}
