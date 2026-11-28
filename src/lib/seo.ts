import type { Metadata } from "next";
import { getSiteUrl } from "./site-url";

export const projectUrl = "https://github.com/shyksalman/devtools";
export const informationPages = [
  { path: "/about", label: "About" },
  { path: "/contact", label: "Contact" },
  { path: "/privacy", label: "Privacy Policy" },
  { path: "/terms", label: "Terms of Use" },
  { path: "/disclaimer", label: "Disclaimer" },
  { path: "/faq", label: "FAQ" },
];

export function pageMetadata(path: string, title: string, description: string, article?: { publishedTime: string; modifiedTime?: string }): Metadata {
  const origin = getSiteUrl();
  const url = origin ? new URL(path, origin).href : undefined;
  const image = origin ? new URL("/social-card", origin).href : undefined;
  const socialTitle = path === "/" ? title : `${title} | DevToolBox`;

  return {
    title: path === "/" ? { absolute: title } : title,
    description,
    robots: { index: process.env.VERCEL_ENV !== "preview", follow: true },
    alternates: url ? { canonical: url } : undefined,
    openGraph: {
      ...(article ? { type: "article", ...article } : { type: "website" }), siteName: "DevToolBox", title: socialTitle, description, url,
      images: image ? [{ url: image, width: 1200, height: 630, alt: "DevToolBox developer utilities" }] : undefined,
    },
    twitter: {
      card: "summary_large_image", title: socialTitle, description, images: image ? [image] : undefined,
    },
  };
}
