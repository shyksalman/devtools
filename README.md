# ToolsRivet

ToolsRivet offers 16 free developer utilities for formatting, converting, generating and inspecting data. Fifteen tools process inputs in the browser. Webhook Inspector accepts test requests on the server and retains them temporarily.

## Run locally

Requires Node.js 20.9+ and pnpm.

```bash
pnpm install --frozen-lockfile
pnpm dev
```

Open http://localhost:3000.

## Verify

```bash
pnpm typecheck
pnpm test
pnpm build
```

The workflow tests cover all 16 tools, with valid, malformed and boundary inputs. To test the full UI, install Chromium with `pnpm exec playwright-core install chromium`, start the app, then run `pnpm test:browser`. Set `DEVTOOLBOX_TEST_URL` if the server uses another port. Set `DEVTOOLBOX_CHROMIUM_PATH` to use an existing Chromium executable.

## Deploy

Set `DEVTOOLBOX_SITE_URL` to the real public HTTPS origin before building. The value supplies canonical URLs and populates the sitemap. On Vercel, the production domain from `VERCEL_PROJECT_PRODUCTION_URL` is the fallback when system values are exposed. Preview pages return a noindex directive. On localhost, the sitemap and robots file use the local origin when this setting is absent. The app runs on a Next.js Node server. A static export cannot receive webhooks.

Run `pnpm test:seo` after building, with the same `DEVTOOLBOX_SITE_URL` in the command environment. It checks the initial HTML, crawlable links, canonical URLs, index directives and sitemap coverage. After deployment, submit `/sitemap.xml` in Google Search Console and use URL Inspection to verify the public pages.

Webhook Inspector uses process memory, so run it on a single long-lived Node instance. Restarting the process or moving requests to a different instance discards the inbox view. Use an HTTPS deployment for external callbacks. Configure ingress to bound request bodies and request duration, and avoid logging callback URLs, authorization headers or bodies. The app expires inboxes after 30 minutes, enforces a 64 KiB request limit, stores up to 20 requests per inbox and accepts only selected headers into the event record. Send synthetic data.

## Market and launch strategy

Start with tasks developers can finish in one visit. Prioritize search landing pages by job, with distinct examples and scope for each. The launch order below is a hypothesis based on comparable products and workflow fit. It uses no inferred traffic or search-volume numbers.

| Priority | Audience and search intent | Page and workflow |
| --- | --- | --- |
| 1 | API and frontend debugging. “fix trailing comma JSON”, “validate JSON online”, “decode JWT expiration”, “convert curl to Python requests” | Lead with JSON Formatter, JSON Validator, JWT Decoder and cURL to Python. Cross-link tools where users can continue the same debugging task, and show a usable example above the fold. |
| 2 | Scripting and configuration. “Base64URL decode UTF-8”, “URL decode plus sign”, “generate multiple UUID v4”, “cron next run time zone”, “YAML to JSON”, “JSON sample to TypeScript type” | Group encoding and configuration workflows. Demonstrate inputs with Unicode, time zones and nested keys. Publish concise tutorials when a question needs more than the tool page. |
| 3 | Testing and cleanup. “JavaScript regex named groups”, “format an SQL query”, “format HTML fragment”, “minify CSS”, “inspect a test webhook” | Set dialect and format expectations on each tool. Feature the webhook workflow publicly after verifying external callbacks against the real HTTPS deployment and testing expiry and deletion there. |

[CyberChef](https://github.com/gchq/CyberChef) demonstrates the value of browser-local transforms. [JWT.io](https://www.jwt.io/) makes decoded claims and signature verification separate actions. [curlconverter](https://curlconverter.com/) leads with paste-ready examples. [Crontab.guru](https://crontab.guru/) emphasizes quick schedule editing. [Webhook.site](https://docs.webhook.site/) documents the disposable callback workflow. ToolsRivet focuses on short, linked workflows and clear input handling.

Before launch, run the browser smoke test, verify the public callback, and submit the populated sitemap. Use search-console page impressions, clicks and real queries to decide which tool pages to improve first. Gather qualitative feedback about failed inputs and missing options without collecting pasted data. Consider monetization after repeat usage and traffic are established. Keep basic tools free and usable without an account.

## Maintainer

Salman Ahmed · [LinkedIn](https://www.linkedin.com/in/salman-ahmed-software-engineer/) · [Portfolio](https://www.salmanahmed.live)
# toolsrivet
# devtools
# devtools

## Developer guides

The guide catalog lives in `src/lib/guides`. Give each guide a unique slug and link it to relevant tools and articles. Keep the publication date stable and record the date of substantive changes in the guide metadata when editing an article.

## AdSense review

Set `DEVTOOLBOX_ADSENSE_PUBLISHER_ID` to your publisher ID in the deployment environment, using the `pub-` prefix. Check that `/ads.txt` serves the seller record shown in your AdSense account. If offered, use the ads.txt snippet to verify the site and request review. The route returns 404 until a valid publisher ID is set. See [Google's site connection instructions](https://support.google.com/adsense/answer/7584263).

Before serving ads, configure consent with a [Google-certified consent management platform](https://support.google.com/adsense/answer/7670013) where required. Keep Webhook Inspector, webhook API responses and error pages free of ads. Place any future ad units away from tool controls such as Format, Decode, Copy and Download.

Once the revision is live, check representative URLs in PageSpeed Insights and monitor Core Web Vitals in Search Console. Use the public origin when checking redirects, canonicals, the social image and the sitemap.
