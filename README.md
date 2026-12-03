# ToolsRivet

Free developer tools that run in your browser.

**Live site:** https://www.toolsrivet.com/

ToolsRivet offers 16 free tools for formatting, validating, converting, and inspecting data without an account. Paste JSON, a JWT, a cURL command, a cron line, SQL, a URL, or Base64 on the homepage to get a quick result and a link to the full tool.

## Tools

- [JSON Formatter](https://www.toolsrivet.com/tools/json-formatter)
- [JSON Validator](https://www.toolsrivet.com/tools/json-validator)
- [JSON Diff & Compare](https://www.toolsrivet.com/tools/json-comparer)
- [JWT Decoder](https://www.toolsrivet.com/tools/jwt-decoder)
- [Base64 Encoder / Decoder](https://www.toolsrivet.com/tools/base64)
- [URL Encoder / Decoder](https://www.toolsrivet.com/tools/url-encoder)
- [UUID Generator](https://www.toolsrivet.com/tools/uuid-generator)
- [Cron Expression Generator](https://www.toolsrivet.com/tools/cron-generator)
- [cURL to Python](https://www.toolsrivet.com/tools/curl-to-python)
- [JSON to TypeScript](https://www.toolsrivet.com/tools/json-to-typescript)
- [YAML to JSON](https://www.toolsrivet.com/tools/yaml-to-json)
- [SQL Formatter](https://www.toolsrivet.com/tools/sql-formatter)
- [HTML Formatter](https://www.toolsrivet.com/tools/html-formatter)
- [CSS Minifier](https://www.toolsrivet.com/tools/css-minifier)
- [Regex Tester](https://www.toolsrivet.com/tools/regex-tester)
- [Webhook Inspector](https://www.toolsrivet.com/tools/webhook-inspector)

Each tool page explains what the tool does, shows a worked example, and lists limitations and FAQs. See the [developer guides](https://www.toolsrivet.com/blog) for walkthroughs.

## Privacy

Nearly all tools process input in your browser, so your text stays on your device. Webhook Inspector is the exception. It stores incoming test requests on the server for up to 30 minutes. [Privacy policy](https://www.toolsrivet.com/privacy)

## Tech stack

- Next.js 15 with the App Router, React 19, and TypeScript 5
- Tailwind CSS 3 and Lucide icons
- CodeMirror for the JSON editor, Prettier for HTML formatting, PostCSS for CSS minification, and `yaml` and `cron-parser` for parsing
- pnpm and Playwright Core for browser smoke tests

## Run it locally

Requires Node.js 20.9+ and pnpm.

```bash
pnpm install --frozen-lockfile
pnpm dev
```

Open http://localhost:3000.

```bash
pnpm typecheck
pnpm test
pnpm build
pnpm test:seo
```

Run `pnpm start` to serve the production build. For the browser smoke test, install Chromium with `pnpm exec playwright-core install chromium`, start the app, then run `pnpm test:browser`.

Local setup works without environment variables. `DEVTOOLBOX_SITE_URL` overrides the development origin for the sitemap, robots.txt and structured data. Page metadata always uses the production domain. Set `DEVTOOLBOX_TEST_URL` if the browser test server uses another address, or `DEVTOOLBOX_CHROMIUM_PATH` to use an existing Chromium executable.

Webhook inboxes live in process memory. For external callback testing, use HTTPS and a single long-lived Node.js process so each request can reach the inbox.

## Feedback

[Suggest a tool or report a bug](https://www.toolsrivet.com/contact).
