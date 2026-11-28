import { headers } from "next/headers";
import { getSiteUrl } from "./site-url";

export async function getCrawlerOrigin(): Promise<URL | undefined> {
  const configuredOrigin = getSiteUrl();
  if (configuredOrigin) return configuredOrigin;

  if (process.env.NODE_ENV !== "development") return;

  // Only trust the request host as a fallback for local development.
  const host = (await headers()).get("host");
  if (!host || !/^(?:localhost|127\.0\.0\.1|\[::1\])(?::[0-9]{1,5})?$/i.test(host)) return;
  const origin = "http://" + host;
  if (URL.canParse(origin)) return new URL(origin);
}
