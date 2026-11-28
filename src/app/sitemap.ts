import type { MetadataRoute } from "next";
import { getCrawlerOrigin } from "@/lib/crawler-origin";
import { informationPages } from "@/lib/seo";
import { guides, guidePath, guidePublicationDate } from "@/lib/guides";
import { tools } from "@/lib/tools";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = await getCrawlerOrigin();
  if (!origin) return [];
  const staticPaths = ["/", "/blog", ...informationPages.map(({ path }) => path), ...tools.filter((tool) => tool.status === "available").map((tool) => "/tools/" + tool.slug)]
    .map((path) => ({ url: new URL(path, origin).href }));
  return [...staticPaths, ...guides.map(({ slug, updatedOn }) => ({
    url: new URL(guidePath(slug), origin).href,
    lastModified: updatedOn ?? guidePublicationDate,
  }))];
}
