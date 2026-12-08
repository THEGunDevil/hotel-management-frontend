import "./globals.css";
import type { Metadata } from "next";
import { Providers } from "@/components/Providers";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://padmariverside.com";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Padma Riverside Hotel — A quiet stay by the river",
    template: "%s · Padma Riverside Hotel",
  },
  description:
    "A twelve-room riverside retreat in Shahzadpur, Sirajganj. Home-style breakfast, warm hospitality and the Padma at the end of the lane. Book direct with an advance deposit or pay at the hotel.",
  openGraph: {
    title: "Padma Riverside Hotel",
    description:
      "A quiet stay by the river in Shahzadpur, Sirajganj. Twelve calm rooms, home-style breakfast and warm Bangladeshi hospitality.",
    type: "website",
    locale: "en_BD",
    siteName: "Padma Riverside Hotel",
  },
};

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
          href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,300..700&family=Manrope:wght@300..800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
