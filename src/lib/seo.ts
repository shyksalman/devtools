import type { Metadata } from "next";
import { SITE_URL } from "./site-url";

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
  const pathname = new URL(path, SITE_URL).pathname.replace(/\/+$/, "");
  const url = SITE_URL + pathname;
  const image = SITE_URL + "/social-card";
  const socialTitle = path === "/" ? title : `${title} | ToolsRivet`;

  return {
    title: path === "/" ? { absolute: title } : title,
    description,
    robots: { index: process.env.VERCEL_ENV !== "preview", follow: true },
    alternates: { canonical: url },
    openGraph: {
      ...(article ? { type: "article", ...article } : { type: "website" }), siteName: "ToolsRivet", title: socialTitle, description, url,
      images: [{ url: image, width: 1200, height: 630, alt: "ToolsRivet developer utilities" }],
    },
    twitter: {
      card: "summary_large_image", title: socialTitle, description, images: [image],
    },
  };
}
