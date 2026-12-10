const assert = require("node:assert/strict");
const { readFileSync, readdirSync } = require("node:fs");
const { join } = require("node:path");

const siteUrl = "https://www.toolsrivet.com";

const base = join(".next", "server", "app");
const read = (path) => readFileSync(join(base, path), "utf8");
const homepage = read("index.html");
const robots = read("robots.txt.body");
const sitemap = read("sitemap.xml.body");
assert.equal(
  read("ads.txt.body"),
  "google.com, pub-6375187801487053, DIRECT, f08c47fec0942fa0\n",
  "The production build must publish the AdSense seller record.",
);
const absolute = (path) => new URL(path, siteUrl).href;
const toolLinks = new Set(Array.from(homepage.matchAll(/<a\b[^>]*\bhref="(\/tools\/[a-z0-9-]+)"/g), (match) => match[1]));
const toolPages = readdirSync(join(base, "tools"))
  .filter((name) => name.endsWith(".html"))
  .map((name) => "/tools/" + name.slice(0, -5));
assert.ok(toolPages.length >= 16, "Expected at least 16 tool pages.");
assert.deepEqual([...toolLinks].sort(), toolPages.sort(), "Homepage links and prerendered tool pages must agree.");
const directorySchema = JSON.parse(homepage.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)?.[1] ?? "{}")["@graph"];
assert.deepEqual(
  directorySchema?.find((item) => item["@type"] === "ItemList")?.itemListElement.map((item) => item.url).sort(),
  toolPages.map(absolute).sort(),
  "Homepage structured data must list the published tools.",
);
const directory = homepage.match(/<section\b[^>]*\bid="tools"[^>]*>[\s\S]*?<\/section>/)?.[0] ?? "";
const directoryLinks = Array.from(directory.matchAll(/<a\b[^>]*\bhref="(\/tools\/[a-z0-9-]+)"/g), (match) => absolute(match[1]));
const directoryItems = directorySchema.find((item) => item["@type"] === "ItemList").itemListElement;
assert.deepEqual(directoryItems.map(({ url }) => url), directoryLinks, "ItemList order must match the visible directory.");
assert.deepEqual(directoryItems.map(({ position }) => position), directoryLinks.map((_, index) => index + 1));
assert.match(robots, /^User-Agent:\s*\*$/mi);
assert.match(robots, /^Allow:\s*\/$/mi);
assert.deepEqual(Array.from(robots.matchAll(/^Disallow:\s*(.+)$/gmi), (match) => match[1].trim()), ["/api/"]);
assert.ok(robots.includes("Sitemap: " + absolute("/sitemap.xml")));
const infoPages = ["/about", "/contact", "/privacy", "/terms", "/disclaimer", "/faq"];
const articlePages = readdirSync(join(base, "blog"))
  .filter((name) => name.endsWith(".html"))
  .map((name) => "/blog/" + name.slice(0, -5));
assert.equal(articlePages.length, 15);
const indexablePages = ["/", "/blog", ...toolPages, ...infoPages, ...articlePages];
const knownPages = new Set(indexablePages);
const htmlFor = (path) => path === "/" ? homepage : read(path.slice(1) + ".html");
const incoming = new Map(indexablePages.map((path) => [path, 0]));
for (const [article, tool] of [
  ["compare-json-objects", "json-comparer"],
  ["uuid-in-python", "uuid-generator"],
  ["curl-to-python", "curl-to-python"],
  ["html-formatting", "html-formatter"],
  ["format-sql-queries", "sql-formatter"],
]) {
  assert.ok(htmlFor("/blog/" + article).includes('href="/tools/' + tool + '"'), article + " needs its matching tool.");
  assert.ok(htmlFor("/tools/" + tool).includes('href="/blog/' + article + '"'), tool + " needs its matching guide.");
}
assert.doesNotMatch(sitemap, /<loc>https?:\/\/(?:localhost|127\.0\.0\.1)(?:[:/])/i);
assert.deepEqual(
  Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), (match) => match[1]).sort(),
  indexablePages.map((path) => path === "/" ? siteUrl : absolute(path)).sort(),
  "The sitemap must contain one canonical URL for each indexable page.",
);

const titles = new Set();
const descriptions = new Set();
for (const path of indexablePages) {
  const html = htmlFor(path);
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  const description = html.match(/<meta name="description" content="([^"]+)"/)?.[1];
  assert.ok(title && !titles.has(title), path + " needs a unique title.");
  assert.ok(description && !descriptions.has(description), path + " needs a unique description.");
  assert.equal((html.match(/<h1[ >]/g) ?? []).length, 1, path + " needs one H1 in the initial HTML.");
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  assert.ok(canonical, path + " needs a canonical URL.");
  assert.equal(canonical, path === "/" ? siteUrl : absolute(path), path + " needs a self-referencing canonical.");
  const ogUrl = html.match(/<meta property="og:url" content="([^"]+)"/)?.[1];
  assert.ok(ogUrl, path + " needs an Open Graph URL.");
  assert.equal(ogUrl, canonical);
  assert.match(html, /<meta name="robots" content="index,\s*follow"/, path + " must allow indexing.");
  assert.ok(html.includes('<meta property="og:title" content="' + title + '"'), path + " needs a page-specific OG title.");
  assert.ok(html.includes('<meta name="twitter:title" content="' + title + '"'), path + " needs a page-specific Twitter title.");
  assert.ok(html.includes('<meta property="og:description" content="' + description + '"'));
  assert.ok(html.includes('<meta name="twitter:description" content="' + description + '"'));
  assert.ok(html.includes('<meta property="og:image" content="' + absolute("/social-card") + '"'));
  assert.ok(html.includes('<meta name="twitter:image" content="' + absolute("/social-card") + '"'));
  assert.match(html, /<meta name="twitter:card" content="summary_large_image"/);

  const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)?.[1] ?? "{}")["@graph"];
  if (path !== "/") {
    const crumb = graph?.find((item) => item["@type"] === "BreadcrumbList");
    assert.equal(crumb?.itemListElement.at(-1).item, canonical, path + " needs a canonical breadcrumb.");
    assert.ok(crumb.itemListElement.length >= 2);
    for (const [index, item] of crumb.itemListElement.entries()) {
      assert.equal(item["@type"], "ListItem");
      assert.equal(item.position, index + 1);
      assert.ok(item.name && new URL(item.item).origin === siteUrl);
    }
  }
  const internal = [...html.matchAll(/<a\b[^>]*\bhref="(\/(?!\/)[^"]*|#[^"]+)"/g)]
    .map((match) => new URL(match[1], canonical));
  for (const link of internal) {
    assert.ok(knownPages.has(link.pathname), path + " links to missing " + link.pathname);
    if (link.pathname !== path) incoming.set(link.pathname, incoming.get(link.pathname) + 1);
    if (link.hash) assert.ok(htmlFor(link.pathname).includes('id="' + link.hash.slice(1) + '"'), path + " has a broken anchor.");
  }
  if (path.startsWith("/blog/")) {
    const article = graph.find((item) => item["@type"] === "Article");
    assert.equal(article?.mainEntityOfPage, canonical);
    assert.deepEqual(article.author, { "@type": "Person", name: "Salman Ahmed", url: absolute("/about") });
    assert.match(html, /By <a\b[^>]*href="\/about"[^>]*>Salman Ahmed<\/a> · <time\b/);
    assert.equal(article.publisher.url, siteUrl);
    assert.ok(html.includes('datetime="' + article.datePublished + '"') || html.includes('dateTime="' + article.datePublished + '"'));
    assert.match(html, /property="og:type" content="article"/);
    assert.match(html, /<pre[^>]*><code>/);
    assert.ok(internal.some((url) => url.pathname.startsWith("/tools/")));
    assert.ok(internal.some((url) => url.pathname.startsWith("/blog/") && url.pathname !== path));
  }

  if (path.startsWith("/tools/")) {
    assert.ok(internal.some((url) => url.pathname.startsWith("/blog/")), path + " needs a guide link.");
    const tool = graph.find((item) => item["@type"] === "WebApplication");
    assert.equal(tool?.url, canonical);
    const decodedDescription = description.replace(/&(amp|quot|#x27|lt|gt);/g, (_, entity) => ({ amp: "&", quot: '"', "#x27": "'", lt: "<", gt: ">" })[entity]);
    assert.equal(tool.description, decodedDescription, path + " needs matching metadata and application descriptions.");
    assert.equal(tool.applicationCategory, "DeveloperApplication");
    assert.equal(tool.operatingSystem, "Any");
    assert.equal(tool.offers.price, 0);
    assert.ok(!("review" in tool) && !("aggregateRating" in tool));
    assert.equal(graph.find((item) => item["@type"] === "BreadcrumbList")?.itemListElement.at(-1).item, canonical);
    for (const heading of ["What this tool does", "When to use it", "How to use it", "Worked example", "Supported features and limitations", "Common mistakes and edge cases", "Frequently asked questions", "Related tools"]) {
      assert.ok(html.includes(">" + heading + "</h2>"), path + " needs " + heading + ".");
    }
  }

  for (const infoPath of infoPages) {
    assert.ok(html.includes('href="' + infoPath + '"'), path + " must link to " + infoPath);
  }
  assert.doesNotMatch(html, /<script\b[^>]*src="https:\/\/pagead2\.googlesyndication\.com\/pagead\/js\/adsbygoogle\.js/,
    path + " must defer loading AdSense until after hydration.");
  if (process.env.DEVTOOLBOX_ADSENSE_ENABLED !== "true" || path === "/tools/webhook-inspector") {
    assert.doesNotMatch(html, /class="adsbygoogle"/);
  }
  titles.add(title);
  descriptions.add(description);
}

for (const [path, count] of incoming) assert.ok(count > 0, "Orphan page: " + path);

const notFound = read("_not-found.html");
assert.match(notFound, /Page not found/);
assert.match(notFound, /<meta name="robots" content="noindex"/);
assert.doesNotMatch(notFound, /<meta name="robots" content="index/);
console.log("SEO checks passed for " + indexablePages.length + " indexable pages and the custom 404.");
