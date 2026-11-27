const assert = require("node:assert/strict");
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
    assert.ok(response.ok, "Start the DevToolBox app before running the browser smoke test.");
  });
  const browser = await chromium.launch({ executablePath: process.env.DEVTOOLBOX_CHROMIUM_PATH || undefined });
  try {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, acceptDownloads: true });
    const page = await context.newPage();
    page.setDefaultTimeout(7000);
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(baseUrl + "/#tools");
    assert.equal(await page.locator('#tools a[href^="/tools/"]').count(), 16);
    await page.getByRole("textbox", { name: "Search developer tools" }).fill("webhook");
    assert.equal(await page.locator('#tools a[href^="/tools/"]').count(), 1);
    await page.getByRole("link", { name: /Webhook Inspector/ }).click();
    await page.getByRole("button", { name: "Create inbox" }).click();
    const callback = await page.getByLabel("Callback URL").inputValue();
    assert.ok(callback.startsWith(baseUrl + "/api/webhooks/"));
    await page.getByRole("button", { name: "Send sample" }).click();
    await page.getByText("Sample event received.", { exact: true }).waitFor();
    await page.locator("summary").first().click();
    await page.getByText(/demo\.created/).waitFor();
    await page.getByRole("button", { name: "Delete inbox" }).click();
    await page.getByText("Inbox deleted.", { exact: true }).waitFor();
    console.log("Webhook Inspector passed inbox creation, sample delivery, reading, and deletion.");

    for (const [slug, action, expected] of examples) {
      await page.goto(baseUrl + "/tools/" + slug);
      await page.getByRole("heading", { level: 1 }).waitFor();
      await page.getByRole("button", { name: "Load example" }).click();
      await page.getByRole("button", { name: action, exact: true }).click();
      await page.waitForFunction(() => document.querySelector("#tool-output")?.value);
      assert.match(await page.getByLabel("Output", { exact: true }).inputValue(), expected, slug);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), slug + " mobile width");
      assert.ok(await page.getByRole("button", { name: "Copy", exact: true }).isEnabled());
      if (slug === "yaml-to-json") {
        const downloading = page.waitForEvent("download");
        await page.getByRole("button", { name: "Download", exact: true }).click();
        assert.equal((await downloading).suggestedFilename(), "yaml-to-json.json");
      }
      await page.getByRole("button", { name: "Clear", exact: true }).click();
      assert.equal(await page.getByLabel("Output", { exact: true }).inputValue(), "");
      console.log(slug + " passed example, output, and mobile-width checks.");
    }

    await page.goto(baseUrl + "/tools/json-comparer");
    await page.getByRole("button", { name: "Load example" }).click();
    await page.getByRole("button", { name: "Compare JSON" }).click();
    await page.getByText("4 differences found.", { exact: true }).waitFor();
    assert.equal(await page.locator("mark[data-difference]").count(), 5);
    await page.getByRole("button", { name: "Removed 1" }).click();
    await page.getByText("/legacy", { exact: true }).waitFor();
    assert.equal(await page.locator("mark[data-difference=removed]").count(), 1);
    assert.equal(await page.locator("mark[data-difference=changed]").count(), 0);
    await page.getByRole("button", { name: "Edit inputs" }).click();
    await page.getByRole("textbox", { name: "Original JSON" }).waitFor();
    assert.equal(await page.getByText("/version", { exact: true }).count(), 0);

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(baseUrl + "/tools/json-formatter");
    const json = JSON.stringify(Array.from({ length: 900 }, (_, index) => ({ index })), null, 2);
    await page.locator(".cm-content").first().fill(json + ",,");
    await page.getByRole("button", { name: "Format JSON", exact: true }).click();
    await page.getByText(/Try Correct JSON/).waitFor();
    await page.getByRole("button", { name: "Correct JSON", exact: true }).click();
    await page.getByText(/Trailing commas removed/).waitFor();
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
