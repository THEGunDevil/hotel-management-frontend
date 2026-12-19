import { getServerSiteSettings } from "@/lib/siteSettingsServer";
import { MyBookingsClient } from "./MyBookingsClient";

export default async function MyBookingsPage() {
  const site = await getServerSiteSettings();
  return <MyBookingsClient initialSettings={site} />;
}