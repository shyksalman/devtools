export const SITE_URL = "https://www.toolsrivet.com";

export function canonicalUrl(path: string): string {
  return SITE_URL + new URL(path, SITE_URL).pathname.replace(/\/+$/, "");
}
