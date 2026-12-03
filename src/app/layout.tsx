import type { Metadata } from "next";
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
        <script async src={adsenseScriptUrl} crossOrigin="anonymous" />
      </head>
      <body>
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
