export const categories = [
  "JSON & data conversion", "Encoding & security", "API & debugging",
  "Code formatting", "Testing & validation", "Generators",
] as const;
export type ToolCategory = (typeof categories)[number];

export type Tool = {
  slug: string;
  name: string;
  description: string;
  category: ToolCategory;
  status: "available" | "coming-soon";
  featured?: boolean;
};

export const tools: Tool[] = [
  { slug: "json-formatter", name: "JSON Formatter", description: "Format, validate and make JSON easier to read.", category: "JSON & data conversion", status: "available", featured: true },
  { slug: "json-validator", name: "JSON Validator", description: "Find JSON syntax errors before using a payload.", category: "Testing & validation", status: "available" },
  { slug: "json-comparer", name: "JSON Comparer", description: "Highlight, count and inspect differences between two JSON documents.", category: "JSON & data conversion", status: "available" },
  { slug: "jwt-decoder", name: "JWT Decoder", description: "Decode JSON Web Tokens and inspect their claims.", category: "Encoding & security", status: "available" },
  { slug: "base64", name: "Base64 Encoder / Decoder", description: "Encode or decode Base64 text in seconds.", category: "Encoding & security", status: "available" },
  { slug: "url-encoder", name: "URL Encoder / Decoder", description: "Safely encode and decode URL components.", category: "Encoding & security", status: "available" },
  { slug: "uuid-generator", name: "UUID Generator", description: "Generate random UUID v4 identifiers.", category: "Generators", status: "available" },
  { slug: "regex-tester", name: "Regex Tester", description: "Test regular expressions against sample text.", category: "Testing & validation", status: "available" },
  { slug: "cron-generator", name: "Cron Expression Generator", description: "Build and understand cron schedules.", category: "Generators", status: "available" },
  { slug: "curl-to-python", name: "cURL to Python", description: "Convert cURL requests into Python requests code.", category: "API & debugging", status: "available" },
  { slug: "json-to-typescript", name: "JSON to TypeScript", description: "Generate TypeScript types from JSON data.", category: "JSON & data conversion", status: "available" },
  { slug: "yaml-to-json", name: "YAML to JSON", description: "Convert YAML documents into JSON.", category: "JSON & data conversion", status: "available" },
  { slug: "sql-formatter", name: "SQL Formatter", description: "Clean up SQL queries with consistent formatting.", category: "Code formatting", status: "available" },
  { slug: "html-formatter", name: "HTML Formatter", description: "Indent and tidy HTML markup.", category: "Code formatting", status: "available" },
  { slug: "css-minifier", name: "CSS Minifier", description: "Reduce CSS whitespace for smaller assets.", category: "Code formatting", status: "available" },
  { slug: "webhook-inspector", name: "Webhook Inspector", description: "Inspect incoming webhook requests in a test inbox.", category: "API & debugging", status: "available" }
];
