import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/site-url";
import { tools } from "@/lib/tools";

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = getSiteUrl();
  if (!origin) return [];
  return ["/", ...tools.filter((tool) => tool.status === "available").map((tool) => "/tools/" + tool.slug)]
    .map((path) => ({ url: new URL(path, origin).href }));
}
