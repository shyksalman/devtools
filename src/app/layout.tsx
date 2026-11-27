import type { Metadata } from "next";
import "./globals.css";
import { getSiteUrl } from "@/lib/site-url";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: {
    default: "DevToolBox — Simple tools for developers",
    template: "%s | DevToolBox"
  },
  description: "Fast, free, privacy-friendly developer utilities. Format JSON, decode tokens, convert data and more.",
  metadataBase: getSiteUrl(),
  openGraph: {
    title: "DevToolBox — Simple tools for developers",
    description: "A focused collection of fast, privacy-friendly developer utilities.",
    type: "website"
  },
  robots: { index: true, follow: true }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <SiteHeader />
        {children}
        <footer className="border-t border-line/80 mt-20">
          <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} DevToolBox. Built for the people who build.</p>
            <p>Free tools · No account required · Most tools run in your browser</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
