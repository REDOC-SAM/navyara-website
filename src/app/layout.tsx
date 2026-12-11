import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter, Pinyon_Script } from "next/font/google";
import { headers } from "next/headers";
import { PageViewTracker } from "@/components/analytics/Trackers";
import { Providers } from "@/components/motion/Providers";
import { site } from "@/lib/site";
import "./globals.css";

const display = Cormorant_Garamond({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
});

const body = Inter({
  variable: "--font-body",
  subsets: ["latin"],
});

// Flowing script for single accent words, e.g. "shine".
const script = Pinyon_Script({
  variable: "--font-script",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.siteUrl),
  title: { default: `${site.name} · ${site.tagline}`, template: `%s · ${site.name}` },
  description: site.description,
  openGraph: { siteName: site.name, type: "website", locale: "en_IN" },
};

export const viewport: Viewport = { themeColor: "#22362c" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Reading the request makes every page render per request, so each one gets
  // the Content-Security-Policy nonce set in middleware.ts.
  await headers();
  return (
    <html lang="en-IN">
      <body className={`${display.variable} ${body.variable} ${script.variable} antialiased`}>
        <Providers>{children}</Providers>
        <PageViewTracker />
      </body>
    </html>
  );
}
