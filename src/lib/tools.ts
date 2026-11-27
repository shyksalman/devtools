import {
  Braces, ShieldCheck, GitCompareArrows, KeyRound, Binary, Link2, Fingerprint,
  Regex, Clock3, Terminal, FileCode2, FileJson, Database,
  Code2, Palette, Radio
} from "lucide-react";

export type ToolCategory = "JSON" | "Encoding" | "Security" | "Generators" | "Converters" | "Testing";

export type Tool = {
  slug: string;
  name: string;
  description: string;
  category: ToolCategory;
  icon: typeof Braces;
  status: "available" | "coming-soon";
  featured?: boolean;
};

export const tools: Tool[] = [
  { slug: "json-formatter", name: "JSON Formatter", description: "Format, validate and make JSON easier to read.", category: "JSON", icon: Braces, status: "available", featured: true },
  { slug: "json-validator", name: "JSON Validator", description: "Find JSON syntax errors before using a payload.", category: "JSON", icon: ShieldCheck, status: "available" },
  { slug: "json-comparer", name: "JSON Comparer", description: "Highlight, count and inspect differences between two JSON documents.", category: "JSON", icon: GitCompareArrows, status: "available" },
  { slug: "jwt-decoder", name: "JWT Decoder", description: "Decode JSON Web Tokens and inspect their claims.", category: "Security", icon: KeyRound, status: "available" },
  { slug: "base64", name: "Base64 Encoder / Decoder", description: "Encode or decode Base64 text in seconds.", category: "Encoding", icon: Binary, status: "available" },
  { slug: "url-encoder", name: "URL Encoder / Decoder", description: "Safely encode and decode URL components.", category: "Encoding", icon: Link2, status: "available" },
  { slug: "uuid-generator", name: "UUID Generator", description: "Generate random UUID v4 identifiers.", category: "Generators", icon: Fingerprint, status: "available" },
  { slug: "regex-tester", name: "Regex Tester", description: "Test regular expressions against sample text.", category: "Testing", icon: Regex, status: "available" },
  { slug: "cron-generator", name: "Cron Expression Generator", description: "Build and understand cron schedules.", category: "Generators", icon: Clock3, status: "available" },
  { slug: "curl-to-python", name: "cURL to Python", description: "Convert cURL requests into Python requests code.", category: "Converters", icon: Terminal, status: "available" },
  { slug: "json-to-typescript", name: "JSON to TypeScript", description: "Generate TypeScript types from JSON data.", category: "Converters", icon: FileCode2, status: "available" },
  { slug: "yaml-to-json", name: "YAML to JSON", description: "Convert YAML documents into JSON.", category: "Converters", icon: FileJson, status: "available" },
  { slug: "sql-formatter", name: "SQL Formatter", description: "Clean up SQL queries with consistent formatting.", category: "Converters", icon: Database, status: "available" },
  { slug: "html-formatter", name: "HTML Formatter", description: "Indent and tidy HTML markup.", category: "Converters", icon: Code2, status: "available" },
  { slug: "css-minifier", name: "CSS Minifier", description: "Reduce CSS whitespace for smaller assets.", category: "Converters", icon: Palette, status: "available" },
  { slug: "webhook-inspector", name: "Webhook Inspector", description: "Inspect incoming webhook requests in a test inbox.", category: "Testing", icon: Radio, status: "available" }
];

export const categories = ["All", "JSON", "Encoding", "Security", "Generators", "Converters", "Testing"] as const;
