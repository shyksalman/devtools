export function getSiteUrl(): URL | undefined {
  const productionHost = process.env.NODE_ENV === "production" && process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const value = process.env.DEVTOOLBOX_SITE_URL || (productionHost ? "https://" + productionHost : undefined);
  if (!value) return;
  const url = new URL(value);
  if ((url.protocol !== "https:" && url.protocol !== "http:") ||
    url.username || url.password || url.pathname !== "/" || url.search || url.hash) {
    throw new Error("DEVTOOLBOX_SITE_URL must be an HTTP(S) origin.");
  }
  if (process.env.NODE_ENV === "production" && /^(?:localhost\.?$|127\.|0\.0\.0\.0$|\[::1\]$)/i.test(url.hostname)) return;
  return url;
}
