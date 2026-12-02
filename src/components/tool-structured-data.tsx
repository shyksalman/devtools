import { getSiteUrl } from "@/lib/site-url";
import { breadcrumbData, StructuredData } from "./editorial";

const featureLists: Partial<Record<string, readonly string[]>> = {
  "jwt-decoder": [
    "Read JWT header and claims",
    "Show numeric iat, nbf and exp claims as UTC",
    "Does not verify signatures",
    "Copy or download the result",
    "Runs in the browser",
  ],
  "sql-formatter": [
    "Uppercase common SQL keywords",
    "Put top-level clauses on separate lines",
    "Copy or download the result",
    "Does not run or validate queries",
    "Runs in the browser",
  ],
  "html-formatter": [
    "Indent HTML documents and fragments",
    "Use CSS-aware whitespace handling",
    "Skip internal formatting of embedded JavaScript and CSS",
    "Copy or download the result",
    "Runs in the browser",
  ],
  base64: [
    "Encode UTF-8 text as Base64 or Base64URL",
    "Decode Base64 back to text",
    "Accepts line-wrapped input",
    "Copy or download the result",
    "Runs in the browser",
  ],
  "css-minifier": [
    "Remove layout whitespace and ordinary standalone comments",
    "Keep spaces that carry meaning",
    "Keep license and source-map comments",
    "Copy or download the result",
    "Runs in the browser",
  ],
  "regex-tester": [
    "Test JavaScript regular expressions",
    "Show match positions and capture groups",
    "Up to 1,000 matches per run",
    "Runs in a background worker",
    "Runs in the browser",
  ],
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
