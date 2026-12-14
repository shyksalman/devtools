const assert = require("node:assert/strict");
const { readFile } = require("node:fs/promises");
const { chromium } = require("playwright-core");

const baseUrl = process.env.DEVTOOLBOX_TEST_URL || "http://127.0.0.1:3000";
const examples = [
  ["json-validator", "Validate JSON", /Valid JSON/],
  ["jwt-decoder", "Decode JWT", /"signatureVerified": false/],
  ["base64", "Convert Base64", /^[A-Za-z0-9+/]+=*$/],
  ["url-encoder", "Convert URL text", /caf%C3%A9/],
  ["uuid-generator", "Generate UUIDs", /^[a-f0-9-]{36}\n/],
  ["regex-tester", "Test regex", /"id": "1138"/],
  ["cron-generator", "Preview schedule", /Next runs \(UTC\)/],
  ["curl-to-python", "Convert to Python", /requests\.request/],
  ["json-to-typescript", "Generate TypeScript", /export type Root/],
  ["yaml-to-json", "Convert to JSON", /"service": "toolbox"/],
  ["sql-formatter", "Format SQL", /^SELECT.*\nFROM/m],
  ["html-formatter", "Format HTML", /\n\s+<article/],
  ["css-minifier", "Minify CSS", /^\.card\{color:white/],
];

async function verify() {
  await fetch(baseUrl, { signal: AbortSignal.timeout(3000) }).then((response) => {
    assert.ok(response.ok, "Start the ToolsRivet app before running the browser smoke test.");
  });
  const browser = await chromium.launch({ executablePath: process.env.DEVTOOLBOX_CHROMIUM_PATH || undefined });
  try {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: "light", acceptDownloads: true });
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    const page = await context.newPage();
    page.setDefaultTimeout(7000);
    const adsenseUrl = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6375187801487053";
    let adsenseRequests = 0;
    await page.route(adsenseUrl, (route) => {
      adsenseRequests++;
      return route.fulfill({ contentType: "application/javascript", body: "" });
    });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(baseUrl + "/#tools");
    const adsenseScript = page.locator(`script[src="${adsenseUrl}"]`);
    await adsenseScript.waitFor({ state: "attached" });
    assert.equal(await adsenseScript.getAttribute("crossorigin"), "anonymous");
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Guides" }).click();
    await page.getByRole("heading", { name: "Developer guides", exact: true }).waitFor();
    assert.equal(await page.locator(".guide-grid a").count(), 15);
    await page.getByRole("link", { name: /What Is JSON\? Reading an API Response/ }).click();
    await page.getByRole("heading", { name: "What Is JSON? Reading an API Response" }).waitFor();
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), "Guide mobile width");
    await page.getByRole("article").getByRole("link", { name: "JSON Validator", exact: true }).click();
    await page.getByRole("heading", { name: "JSON Validator & Syntax Checker", exact: true }).waitFor();
    await page.getByText("Example input", { exact: true }).waitFor();
    assert.equal(await adsenseScript.count(), 1);
    assert.equal(adsenseRequests, 1, "AdSense must load once across client-side navigation.");
    await page.goto(baseUrl + "/#tools");
    assert.equal(
      await page.locator("body").evaluate((body) => getComputedStyle(body).margin),
      "0px",
      "The global stylesheet must be applied.",
    );
    await page.getByRole("heading", { name: "Paste a sample. Find a developer tool." }).waitFor();
    assert.equal(await page.evaluate(async () => (await document.fonts.load('500 16px Geist')).length), 1);
    const bench = page.getByRole("region", { name: "Paste and detect" });
    const result = bench.getByRole("region", { name: "Result" });
    await bench.getByRole("link", { name: "Open JSON Formatter" }).waitFor();
    await page.getByRole("button", { name: "JWT", exact: true }).click();
    await result.getByText(/signatureVerified/).waitFor();
    await page.getByRole("button", { name: "Cron", exact: true }).click();
    await result.getByText("Next runs (UTC)").waitFor();
    await bench.getByRole("textbox", { name: "Your input" }).fill('{"test":}');
    await bench.getByRole("link", { name: "Open JSON Validator" }).waitFor();
    await bench.getByRole("button", { name: "Clear" }).click();
    await bench.getByText("Waiting for input").waitFor();
    assert.ok(await bench.getByRole("button", { name: "Copy result" }).isDisabled());
    await page.getByRole("button", { name: "Switch to dark mode" }).click();
    await page.reload();
    await page.getByRole("button", { name: "Switch to light mode" }).waitFor();
    assert.equal(await page.locator(".site-shell").getAttribute("data-theme"), "dark");
    const pageColors = () => page.locator(".site-shell").evaluate((shell) => getComputedStyle(shell).getPropertyValue("--bg").trim().toUpperCase());
    const darkBackground = await pageColors();
    for (const path of ["/tools/json-formatter", "/about", "/contact", "/privacy", "/tools/no-such-tool"]) {
      await page.goto(baseUrl + path);
      await page.getByRole("heading", { level: 1 }).waitFor();
      await page.getByRole("navigation", { name: "Main" }).waitFor();
      await page.getByRole("navigation", { name: "Popular tools" }).waitFor();
      await page.getByRole("button", { name: "Switch to light mode" }).waitFor();
      assert.equal(await pageColors(), darkBackground, path + " must use the saved dark theme.");
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), path + " mobile width");
    }
    await page.getByRole("button", { name: "Switch to light mode" }).click();
    await page.goto(baseUrl + "/tools/json-formatter");
    await page.getByRole("button", { name: "Switch to dark mode" }).waitFor();
    await page.locator(".cm-theme-light").first().waitFor();
    assert.notEqual(await pageColors(), darkBackground);
    await page.goto(baseUrl + "/#tools");
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), "Homepage mobile width");
    console.log("Template homepage passed preview, clear, theme persistence and mobile-width checks.");
    assert.equal(await page.locator('#tools a[href^="/tools/"]').count(), 16);
    await page.getByRole("button", { name: /^JSON & data conversion\s*4$/ }).click();
    assert.equal(await page.locator('#tools a[href^="/tools/"]').count(), 4);
    await page.getByRole("button", { name: /^All\s*16$/ }).click();
    await page.getByRole("textbox", { name: "Search developer tools" }).fill("webhook");
    assert.equal(await page.locator('#tools a[href^="/tools/"]').count(), 1);
    await page.getByRole("link", { name: /Webhook Inspector/ }).click();
    await page.getByRole("button", { name: "Create inbox" }).click();
    const callback = await page.getByLabel("Callback URL").inputValue();
    assert.ok(callback.startsWith(baseUrl + "/api/webhooks/"));
    await page.getByRole("button", { name: "Send sample" }).click();
    await page.getByText("Sample event received.", { exact: true }).waitFor();
    await page.locator("summary").first().click();
    await page.locator("details pre").filter({ hasText: /demo\.created/ }).waitFor();
    await page.getByRole("button", { name: "Delete inbox" }).click();
    await page.getByText("Inbox deleted.", { exact: true }).waitFor();
    console.log("Webhook Inspector passed inbox creation, sample delivery, reading, and deletion.");

    let unexpectedRequests = 0;
    const checkLocalProcessing = (request) => {
      if (request.method() !== "GET" || request.resourceType() === "xhr") unexpectedRequests++;
    };
    page.on("request", checkLocalProcessing);
    for (const [slug, action, expected] of examples) {
      await page.goto(baseUrl + "/tools/" + slug);
      await page.getByRole("heading", { level: 1 }).waitFor();
      await page.getByRole("button", { name: "Load example" }).click();
      await page.getByRole("button", { name: action, exact: true }).click();
      await page.waitForFunction(() => document.querySelector("#tool-output")?.value);
      const output = await page.getByLabel("Output", { exact: true }).inputValue();
      assert.match(output, expected, slug);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), slug + " mobile width");
      await page.getByRole("button", { name: "Copy", exact: true }).click();
      await page.getByText("Copied to clipboard.", { exact: true }).waitFor();
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), output);
      const downloading = page.waitForEvent("download");
      await page.getByRole("button", { name: "Download", exact: true }).click();
      const download = await downloading;
      assert.match(download.suggestedFilename(), new RegExp("^" + slug + "\\.[a-z]+$"));
      assert.equal(await readFile(await download.path(), "utf8"), output);
      await page.getByRole("button", { name: "Clear", exact: true }).click();
      assert.equal(await page.getByLabel("Output", { exact: true }).inputValue(), "");
      console.log(slug + " passed example, output, and mobile-width checks.");
    }
    page.off("request", checkLocalProcessing);
    assert.equal(unexpectedRequests, 0, "Browser workbenches must not send input to a service.");

    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto(baseUrl + "/tools/regex-tester");
    const flags = page.getByRole("textbox", { name: "Flags", exact: true });
    assert.ok(await flags.evaluate((input) => input.getBoundingClientRect().right <= innerWidth),
      "The Regex Tester flags field must fit at tablet width.");
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      "Regex Tester must not scroll horizontally at tablet width.");
    await page.getByRole("textbox", { name: "Pattern", exact: true }).focus();
    await page.keyboard.press("Tab");
    assert.ok(await flags.evaluate((input) => input === document.activeElement));
    await page.setViewportSize({ width: 390, height: 844 });

    await page.setViewportSize({ width: 320, height: 720 });
    await page.goto(baseUrl + "/tools/json-comparer");
    const checkReflow = async () => {
      await page.evaluate(() => document.fonts.ready);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "JSON Comparer must fit the viewport");
    };
    await checkReflow();
    await page.getByRole("button", { name: "Load example" }).click();
    await page.getByRole("button", { name: "Compare JSON" }).click();
    await page.getByText("4 differences found.", { exact: true }).waitFor();
    await checkReflow();
    assert.equal(await page.locator("mark[data-difference]").count(), 5);
    await page.getByRole("button", { name: "Removed 1" }).click();
    await page.getByText("/legacy", { exact: true }).waitFor();
    assert.equal(await page.locator("mark[data-difference=removed]").count(), 1);
    assert.equal(await page.locator("mark[data-difference=changed]").count(), 0);
    await page.getByRole("button", { name: "Edit inputs" }).click();
    await page.getByRole("textbox", { name: "Original JSON" }).waitFor();
    assert.equal(await page.getByText("/version", { exact: true }).count(), 0);

    await page.getByRole("textbox", { name: "Original JSON", exact: true }).fill('{"id":9007199254740992}');
    await page.getByRole("textbox", { name: "Updated JSON", exact: true }).fill('{"id":9007199254740993}');
    await page.getByRole("button", { name: "Compare JSON" }).click();
    await page.getByRole("alert").filter({ hasText: /precision/ }).waitFor();
    await checkReflow();

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(baseUrl + "/tools/json-formatter");
    const json = JSON.stringify(Array.from({ length: 900 }, (_, index) => ({ index })), null, 2);
    const input = page.getByRole("textbox", { name: "JSON input" });
    await input.focus();
    await input.press("ControlOrMeta+a");
    await page.keyboard.insertText(json + ",,");
    await page.getByRole("button", { name: "Format JSON", exact: true }).click();
    await page.getByText(/Try Correct JSON/).waitFor();
    await page.getByRole("button", { name: "Correct JSON", exact: true }).click();
    await page.getByText(/Trailing commas removed/).waitFor();
    await page.getByRole("textbox", { name: "Formatted JSON output" }).waitFor();
    const scrollers = page.locator(".cm-scroller");
    assert.equal(await scrollers.count(), 2);
    await scrollers.first().hover();
    await page.mouse.wheel(0, 500);
    await page.waitForFunction(() => document.querySelector(".cm-scroller").scrollTop > 0);
    for (const name of ["input", "output"]) {
      await page.getByRole("button", { name: "Scroll to end of " + name }).click();
      await page.waitForFunction((index) => {
        const element = document.querySelectorAll(".cm-scroller")[index];
        return element.scrollHeight - element.clientHeight - element.scrollTop < 5;
      }, name === "input" ? 0 : 1);
    }
    await page.setViewportSize({ width: 320, height: 720 });
    const sitemap = await (await fetch(baseUrl + "/sitemap.xml")).text();
    const paths = Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), ([, url]) => new URL(url).pathname);
    assert.ok(paths.length >= 39);
    for (const path of paths) {
      const response = await page.goto(baseUrl + path);
      assert.equal(response.status(), 200, path);
      await page.evaluate(() => document.fonts.ready);
      const width = await page.evaluate(() => document.documentElement.scrollWidth);
      assert.ok(width <= 320, path + " is " + width + "px wide at 320px");
    }
    console.log(paths.length + " sitemap pages passed HTTP and 320px reflow checks.");
    assert.deepEqual(errors, []);
    console.log("JSON Formatter passed large paste, repair, wheel scrolling and both End buttons.");
  } finally {
    await browser.close();
  }
}

verify().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
