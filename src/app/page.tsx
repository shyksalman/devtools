import { DisplayAd } from "@/components/display-ad";
import Link from "next/link";
import { PasteWorkbench } from "@/components/paste-workbench";
import { ToolDirectory, type ToolCardCopy } from "@/components/tool-directory";
import { pageMetadata, projectUrl } from "@/lib/seo";
import { getSiteUrl } from "@/lib/site-url";
import { tools } from "@/lib/tools";

const availableTools = tools.filter((tool) => tool.status === "available");
const toolCount = availableTools.length;
const description = `${toolCount} free developer tools, most running in your browser: JSON formatter, validator and diff, JWT decoder, cron generator, regex tester and more. No sign-up.`;
const toolCardCopy: ToolCardCopy = {
  "json-formatter": { description: "Format, beautify and minify JSON." },
  "json-comparer": { name: "JSON Diff & Compare" },
};

export const metadata = pageMetadata(
  "/",
  "ToolsRivet — Free Browser-Based Developer Tools",
  description,
);

export default function HomePage() {
  const origin = getSiteUrl();
  const schema = origin && {
    "@context": "https://schema.org",
    "@graph": [
    { "@type": "WebSite", "@id": new URL("#website", origin).href, name: "ToolsRivet", url: origin.href, description },
    {
      "@type": "Organization", "@id": new URL("#org", origin).href, name: "ToolsRivet",
      url: origin.href, logo: new URL("/icon.svg", origin).href,
      alternateName: ["Tools Rivet"], sameAs: [projectUrl],
    },
    {
      "@type": "ItemList", name: "ToolsRivet tools",
      itemListElement: availableTools.map(({ slug, name }, index) => ({
        "@type": "ListItem", position: index + 1, name: toolCardCopy[slug]?.name ?? name, url: new URL("/tools/" + slug, origin).href,
      })),
    },
    ],
  };

  return (
    <main id="main" tabIndex={-1}>
      {schema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />}
      <DisplayAd placement="banner" />
      <div className="hero">
        <p className="status"><i aria-hidden="true" />{toolCount} tools online, no sign-up</p>
        <h1>Paste anything. Get the right developer tool.</h1>
        <p className="lede">Drop in JSON, a token, a cron line, SQL or a cURL command. ToolsRivet recognises what it is, shows a useful result below, and points you to the full tool when you need more. ToolsRivet is a set of {toolCount} free online developer tools, from a JSON formatter and validator to a JWT decoder, cron generator and regex tester, with most running in your browser.</p>
      </div>
      <PasteWorkbench />
      <p className="privacy-note detector-privacy">The detector on this page runs entirely in your browser. Nothing you paste here is sent to a server.</p>
      <ToolDirectory cardCopy={toolCardCopy} />
      <section className="block" aria-labelledby="featured-guides">
        <h2 id="featured-guides">Learn the workflow</h2>
        <p className="sub">Follow a practical example for a task you’re working on.</p>
        <ul className="guide-grid">
          <li><Link href="/blog/what-is-json"><h3>What is JSON?</h3><p>Read, validate and exchange structured data.</p></Link></li>
          <li><Link href="/blog/cron-expressions"><h3>Understand cron expressions</h3><p>Translate a schedule and check its timezone.</p></Link></li>
          <li><Link href="/blog"><h3>Browse all developer guides</h3><p>Find examples for formats, conversions and debugging.</p></Link></li>
        </ul>
      </section>
      <section className="block" id="how" aria-labelledby="how-h">
        <h2 id="how-h">How it works</h2>
        <p className="sub">The box at the top saves you from hunting through menus when you aren’t sure what a string is.</p>
        <ol className="steps">
          <li><h3>Paste</h3><p>Copy something from a log, an API response, a config file or a ticket and paste it into the input box.</p></li>
          <li><h3>Detect</h3><p>ToolsRivet checks the shape of the text, such as braces for JSON, three dot-separated parts for a JWT, or five fields for cron, and shows a quick result.</p></li>
          <li><h3>Go deeper</h3><p>If you need more, such as removing trailing commas from JSON or inspecting a JWT’s claims, the Open tool button takes you to the full tool for that format.</p></li>
        </ol>
      </section>

      <DisplayAd placement="content" />
      <section className="block" aria-labelledby="rec-h">
        <h2 id="rec-h">What the detector recognises</h2>
        <p className="sub">Detection is based on the text’s format, so check results before relying on them in production.</p>
        <div className="tbl" tabIndex={0} role="region" aria-labelledby="rec-h">
          <table>
            <thead><tr><th scope="col">Format</th><th scope="col">How it’s spotted</th><th scope="col">Quick result</th><th scope="col">Full tool</th></tr></thead>
            <tbody>
              <tr><td>JSON</td><td>Starts with <code>{"{"}</code> or <code>[</code></td><td>Formatted, or the parse error</td><td><Link href="/tools/json-formatter">JSON Formatter</Link></td></tr>
              <tr><td>JWT</td><td>Three compact token segments</td><td>Header, payload and expiry</td><td><Link href="/tools/jwt-decoder">JWT Decoder</Link></td></tr>
              <tr><td>cURL</td><td>Starts with <code>curl</code></td><td>Python requests call</td><td><Link href="/tools/curl-to-python">cURL to Python</Link></td></tr>
              <tr><td>Cron</td><td>Five schedule fields</td><td>Next five runs in UTC</td><td><Link href="/tools/cron-generator">Cron Generator</Link></td></tr>
              <tr><td>SQL</td><td>Starts with <code>SELECT</code>, <code>INSERT</code>, <code>UPDATE</code>…</td><td>Clauses on separate lines</td><td><Link href="/tools/sql-formatter">SQL Formatter</Link></td></tr>
              <tr><td>URL</td><td>Starts with <code>http://</code> or <code>https://</code></td><td>Host, path and query parameters</td><td><Link href="/tools/url-encoder">URL Encoder</Link></td></tr>
              <tr><td>Base64</td><td>Base64 characters that decode to readable text</td><td>Decoded text</td><td><Link href="/tools/base64">Base64 tool</Link></td></tr>
              <tr><td>UUID, HTML, YAML</td><td>Their standard patterns</td><td>Normalised or converted output</td><td>Linked from the result</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="block" id="data" aria-labelledby="data-h">
        <h2 id="data-h">What happens to your data</h2>
        <p className="sub">Most of what developers paste into tools like these is sensitive: tokens, customer records, internal URLs. Here is exactly where it goes.</p>
        <div className="split">
          <div><h3>Most tools: stays in your browser</h3><p>The detector and almost every tool process text with JavaScript on your device. Nothing is uploaded, logged or stored.</p></div>
          <div className="warn"><h3>Webhook Inspector: stored for 30 minutes</h3><p>To show you incoming requests, their bodies are kept in a temporary inbox that expires after 30 minutes. Don’t send production secrets to a test URL.</p></div>
        </div>
        <p className="privacy-note">Full details are in our <Link href="/privacy">Privacy Policy</Link>.</p>
      </section>

      <section className="block" id="faq" aria-labelledby="faq-h">
        <h2 id="faq-h">Questions</h2>
        <p className="sub">See the <Link className="text-accent underline" href="/faq">site FAQ</Link> for details about privacy, limits and troubleshooting.</p>
        <div className="faq">
          <details><summary>Is ToolsRivet free?</summary><p>Yes. Every tool is free and you can use it without an account.</p></details>
          <details><summary>Is it safe to paste a JWT or API response here?</summary><p>The detector and browser-only tools process input locally. Use a synthetic token or response when sharing a screen or reporting a bug. Webhook Inspector receives test requests on the server.</p></details>
          <details><summary>Does the JWT decoder verify signatures?</summary><p>The decoder reads the header and claims. Verify the signature and claims separately in the service that accepts the token.</p></details>
          <details><summary>Why was my text detected as the wrong format?</summary><p>Some formats look alike. A short Base64 string can also be plain text, for example. Open the tool you expected from the list above and paste it there directly.</p></details>
          <details><summary>Can I suggest a new tool?</summary><p>Yes, please. Send it through the <Link href="/contact">contact page</Link>.</p></details>
        </div>
      </section>
    </main>
  );
}
