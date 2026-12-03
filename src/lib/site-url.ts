export const SITE_URL = "https://www.toolsrivet.com";

export function canonicalUrl(path: string): string {
  return SITE_URL + new URL(path, SITE_URL).pathname.replace(/\/+$/, "");
}

export function getSiteUrl(): URL | undefined {
  if (process.env.NODE_ENV === "production") return new URL(SITE_URL);

  const value = process.env.DEVTOOLBOX_SITE_URL;
  if (!value) return;
  const url = new URL(value);
  if ((url.protocol !== "https:" && url.protocol !== "http:") ||
    url.username || url.password || url.pathname !== "/" || url.search || url.hash) {
    throw new Error("DEVTOOLBOX_SITE_URL must be an HTTP(S) origin.");
  }
  return url;
}
