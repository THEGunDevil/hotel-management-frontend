import { getServerSiteSettings } from "@/lib/siteSettingsServer";
import { HomeClient } from "./HomeClient";

export default async function Home() {
  const site = await getServerSiteSettings();
  return <HomeClient initialSettings={site} />;
}