import type { MetadataRoute } from "next";
import { getCrawlerOrigin } from "@/lib/crawler-origin";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const origin = await getCrawlerOrigin();
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: origin ? new URL("/sitemap.xml", origin).href : undefined,
  };
}
