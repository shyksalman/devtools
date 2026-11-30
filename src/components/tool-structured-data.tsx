import { getSiteUrl } from "@/lib/site-url";
import { breadcrumbData, StructuredData } from "./editorial";

const featureLists: Partial<Record<string, readonly string[]>> = {
  "json-to-typescript": [
    "Generate a TypeScript type from a JSON sample",
    "Handles nested objects and arrays",
    "Copy or download the result",
    "Runs in the browser",
  ],
  "curl-to-python": [
    "Convert a literal cURL command to Python requests code",
    "Supports headers, literal request data, basic auth, cookies and redirects",
    "Does not send the request",
    "Copy or download the code",
    "Runs in the browser",
  ],
  "cron-generator": [
    "Preview the next five run times of a cron expression",
    "Presets and custom five-field expressions",
    "UTC and IANA time zones",
    "Copy or download the output",
    "Runs in the browser",
  ],
};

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
      ...(featureLists[slug] && { featureList: featureLists[slug] }),
      ...(slug === "json-validator" && {
        featureList: [
          "Check JSON syntax",
          "Report the root type of valid JSON",
          "Show the parser's error message for invalid JSON",
          "Copy or download the output",
          "Runs in the browser",
        ],
      }),
      ...(slug === "json-formatter" && {
        featureList: [
          "Format and beautify JSON",
          "Minify JSON",
          "Remove trailing commas with Correct JSON",
          "Copy or download the result",
          "Runs in the browser",
        ],
      }),
      ...(slug === "json-comparer" && {
        featureList: [
          "Compare two JSON documents",
          "Filter by added, removed or changed values",
          "Results shown as JSON Pointer paths with before and after values",
          "Ignores object key order and whitespace",
          "Runs in the browser",
        ],
      }),
    },
    breadcrumbData(origin, [{ href: "/#tools", label: "All tools" }, { href, label: name }]),
  ]} />;
}
