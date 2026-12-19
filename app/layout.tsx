import "./globals.css";
import type { Metadata } from "next";
import { Providers } from "@/components/Providers";
import { getServerSiteSettings } from "@/lib/siteSettingsServer";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getServerSiteSettings();
  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: `${site.hotel_name} — ${site.hero_title}`,
      template: `%s · ${site.hotel_name}`,
    },
    description: site.hero_subtitle,
    openGraph: {
      title: site.hotel_name,
      description: site.hero_subtitle,
      type: "website",
      locale: "en_BD",
      siteName: site.hotel_name,
    },
  };
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400..700&family=Manrope:wght@400..800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-background font-sans text-foreground">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
