import { getSiteUrl } from "@/lib/site-url";
import { breadcrumbData, StructuredData } from "./editorial";

export function ToolStructuredData({ slug, name, description }: { slug: string; name: string; description: string }) {
  const origin = getSiteUrl();
  if (!origin) return null;
  const href = "/tools/" + slug;

  return <StructuredData nodes={[
    {
      "@type": "WebApplication", name, description, url: new URL(href, origin).href,
      applicationCategory: "DeveloperApplication",
      operatingSystem: "Any",
      offers: { "@type": "Offer", price: 0, priceCurrency: "USD" },
    },
    breadcrumbData(origin, [{ href: "/#tools", label: "All tools" }, { href, label: name }]),
  ]} />;
}
