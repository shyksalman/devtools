const assert = require("node:assert/strict");
const { readFileSync, readdirSync } = require("node:fs");
const { join } = require("node:path");

const siteUrl = process.env.DEVTOOLBOX_SITE_URL;
assert.ok(siteUrl, "Set DEVTOOLBOX_SITE_URL before building and running the SEO check.");

const base = join(".next", "server", "app");
const read = (path) => readFileSync(join(base, path), "utf8");
const homepage = read("index.html");
const robots = read("robots.txt.body");
const sitemap = read("sitemap.xml.body");
const absolute = (path) => new URL(path, siteUrl).href;
const toolLinks = new Set(Array.from(homepage.matchAll(/<a\b[^>]*\bhref="(\/tools\/[a-z0-9-]+)"/g), (match) => match[1]));
const toolPages = readdirSync(join(base, "tools"))
  .filter((name) => name.endsWith(".html"))
  .map((name) => "/tools/" + name.slice(0, -5));
assert.ok(toolPages.length >= 16, "Expected at least 16 tool pages.");
assert.deepEqual([...toolLinks].sort(), toolPages.sort(), "Homepage links and prerendered tool pages must agree.");
assert.match(robots, /^User-Agent:\s*\*$/mi);
assert.match(robots, /^Allow:\s*\/$/mi);
assert.deepEqual(Array.from(robots.matchAll(/^Disallow:\s*(.+)$/gmi), (match) => match[1].trim()), ["/api/"]);
assert.ok(robots.includes("Sitemap: " + absolute("/sitemap.xml")));
assert.deepEqual(
  Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), (match) => match[1]).sort(),
  ["/", ...toolPages].map(absolute).sort(),
  "The sitemap must contain one canonical URL for the homepage and each tool.",
);

const titles = new Set();
const descriptions = new Set();
for (const path of ["/", ...toolPages]) {
  const html = path === "/" ? homepage : read(path.slice(1) + ".html");
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  const description = html.match(/<meta name="description" content="([^"]+)"/)?.[1];
  assert.ok(title && !titles.has(title), path + " needs a unique title.");
  assert.ok(description && !descriptions.has(description), path + " needs a unique description.");
  assert.equal((html.match(/<h1[ >]/g) ?? []).length, 1, path + " needs one H1 in the initial HTML.");
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  assert.ok(canonical, path + " needs a canonical URL.");
  assert.equal(new URL(canonical).href, absolute(path), path + " needs a self-referencing canonical.");
  assert.match(html, /<meta name="robots" content="index,\s*follow"/, path + " must allow indexing.");
  titles.add(title);
  descriptions.add(description);
}

console.log("SEO checks passed for the homepage and " + toolPages.length + " tool pages.");
