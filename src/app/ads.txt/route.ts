export function GET() {
  const publisherId = process.env.DEVTOOLBOX_ADSENSE_PUBLISHER_ID;
  const headers = { "Content-Type": "text/plain; charset=utf-8" };
  if (!publisherId || !/^pub-[0-9]{16}$/.test(publisherId)) {
    return new Response("No advertising sellers are configured.\n", { status: 404, headers });
  }
  return new Response(`google.com, ${publisherId}, DIRECT, f08c47fec0942fa0\n`, { headers });
}
