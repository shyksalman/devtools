import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import "./site.css";
import { adsenseScriptUrl } from "@/lib/adsense";
import { SITE_URL } from "@/lib/site-url";
import { SiteShell } from "@/components/site-shell";

export const metadata: Metadata = {
  title: {
    default: "ToolsRivet — Simple tools for developers",
    template: "%s | ToolsRivet"
  },
  description: "Fast, free, privacy-friendly developer utilities. Format JSON, decode tokens, convert data and more.",
  metadataBase: new URL(SITE_URL),
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link rel="preload" href="/fonts/geist-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body>
        <SiteShell>{children}</SiteShell>
        <Script id="adsense" src={adsenseScriptUrl} strategy="lazyOnload" crossOrigin="anonymous" />
      </body>
    </html>
  );
}
