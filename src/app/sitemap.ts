import type { MetadataRoute } from "next";
import { canonicalUrl } from "@/lib/site-url";
import { informationPages } from "@/lib/seo";
import { guides, guidePath } from "@/lib/guides";
import { tools } from "@/lib/tools";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPaths = ["/", "/blog", ...informationPages.map(({ path }) => path), ...tools.filter((tool) => tool.status === "available").map((tool) => "/tools/" + tool.slug)]
    .map((path) => ({ url: canonicalUrl(path) }));
  return [...staticPaths, ...guides.map(({ slug, updatedOn }) => ({
    url: canonicalUrl(guidePath(slug)),
    lastModified: updatedOn,
  }))];
}
