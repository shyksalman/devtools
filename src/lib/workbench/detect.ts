import { formatJson } from "./json-text";
import { formatHtml, previewCron, yamlToJson } from "./converters";
import { base64, decodeJwt } from "./transforms";

export type Detection = {
  name: string;
  details?: string;
  slug: string;
  color: string;
  output: string;
  json?: boolean;
};

export const previewLimit = 64 * 1024;

export function detectJson(input: string): Detection {
  try {
    const value = JSON.parse(input);
    const details = Array.isArray(value) ? `${value.length} items` : `${Object.keys(value).length} keys`;
    return { name: "JSON", details, slug: "json-formatter", color: "--c-json", output: formatJson(input), json: true };
  } catch (error) {
    return { name: error instanceof SyntaxError ? "Invalid JSON" : "Preview unavailable", slug: "json-validator", color: "--danger", output: errorMessage(error) };
  }
}

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "This input could not be previewed.";
}

async function preview(format: Omit<Detection, "output">, transform: () => string | Promise<string>): Promise<Detection> {
  try {
    return { ...format, output: await transform() };
  } catch (error) {
    return { ...format, details: "Preview unavailable", color: "--danger", output: errorMessage(error) };
  }
}

export async function detectInput(source: string): Promise<Detection | null> {
  const input = source.trim();
  if (!input || source.length > previewLimit) return null;
  if (/^[{\[]/.test(input)) return detectJson(input);
  if (/^curl\s/i.test(input)) {
    return preview({ name: "cURL", slug: "curl-to-python", color: "--c-con" }, async () => (await import("./curl")).curlToPython(input));
  }
  if (/^eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]*$/.test(input)) {
    return preview({ name: "JWT", details: "Signature unverified", slug: "jwt-decoder", color: "--c-sec", json: true }, () => decodeJwt(input));
  }
  if (/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(input)) {
    return { name: "UUID", slug: "uuid-generator", color: "--c-gen", output: input.toLowerCase() };
  }
  if (/^https?:\/\//i.test(input)) {
    return preview({ name: "URL", slug: "url-encoder", color: "--c-enc" }, () => {
      const url = new URL(input);
      const query = Array.from(url.searchParams, ([key, value]) => `  ${key} = ${value}`);
      return [
        `Protocol  ${url.protocol}`,
        `Host      ${url.host}`,
        `Path      ${url.pathname}`,
        ...(query.length ? ["Query", ...query] : ["Query     none"]),
        ...(url.hash ? [`Fragment  ${url.hash}`] : []),
      ].join("\n");
    });
  }
  if (/^<(?:[a-z]|!doctype|!--)/i.test(input)) {
    return preview({ name: "HTML", slug: "html-formatter", color: "--c-con" }, () => formatHtml(input));
  }
  if (/^(?:select|insert|update|delete|with)\b/i.test(input)) {
    return preview({ name: "SQL", slug: "sql-formatter", color: "--c-con" }, async () => (await import("./sql")).formatSql(input));
  }
  if (/^(?:[\d*,/-]+\s+){3}[\w*,/-]+\s+[\w*,/-]+$/.test(input)) {
    return preview({ name: "Cron", details: "Five fields", slug: "cron-generator", color: "--c-gen" }, () => previewCron(input, "UTC"));
  }
  if (/^(?:---\r?\n)?[\w-]+:[ \t]*(?:[^\r\n]*\r?\n)/.test(input)) {
    return preview({ name: "YAML", slug: "yaml-to-json", color: "--c-con", json: true }, () => yamlToJson(input));
  }
  if (/%[0-9a-f]{2}/i.test(input)) {
    try {
      return { name: "URL-encoded text", slug: "url-encoder", color: "--c-enc", output: decodeURIComponent(input) };
    } catch { /* Treat malformed escapes as plain text. */ }
  }

  const compact = input.replace(/\s/g, "");
  if (compact.length >= 8 && /^[A-Za-z0-9+/_-]+={0,2}$/.test(compact)) {
    try {
      const urlSafe = /[_-]/.test(compact);
      const decoded = base64(compact, "Decode", urlSafe);
      if (decoded && !/[\u0000-\u0008\u000e-\u001f\u007f]/.test(decoded) && base64(decoded, "Encode", urlSafe).replace(/=+$/, "") === compact.replace(/=+$/, "")) {
        return { name: urlSafe ? "Base64URL" : "Base64", details: "Decoded as text", slug: "base64", color: "--c-enc", output: decoded };
      }
    } catch { /* A Base64-shaped string can be ordinary text. */ }
  }

  return {
    name: "Plain text", details: `${source.length} characters`, slug: "base64", color: "--c-enc",
    output: `Base64\n${base64(source, "Encode")}\n\nURL-encoded\n${encodeURIComponent(new TextDecoder().decode(new TextEncoder().encode(source)))}`,
  };
}
