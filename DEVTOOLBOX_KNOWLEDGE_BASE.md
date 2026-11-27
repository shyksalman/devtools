# DevToolBox — Knowledge Base for Codex

## Product
DevToolBox is a modern, professional dark-themed collection of developer utilities. Audience: developers, initially targeting the USA and international English-speaking users. Goal: build useful free tools and organic traffic first; consider ethical, non-intrusive monetization only after product quality and usage grow.

Product principles:
- Browser-first processing and privacy by default.
- No account required for basic tools.
- Fast, responsive, accessible UX.
- Dedicated tool pages with substantive SEO content.
- Keep dependencies and infrastructure lean.
- Do not add backend/database/auth/analytics without a concrete need.

## Current implementation status

The registry exposes all 16 utilities with dedicated pages. JSON Formatter includes trailing-comma correction and scrollable CodeMirror panes. The other browser utilities share a workspace with examples, readable errors, independent scroll, copy and download.

Webhook Inspector uses a bounded, ephemeral Next.js Node route for inbound requests. It has distinct write and read capabilities, expires inboxes automatically and supports early deletion. It requires a single long-lived Node process.

The project includes workflow tests and a Chromium browser smoke suite. Production hosting, a public domain, legal pages and CI are pending.

## Stack
- Next.js 15 App Router
- React 19
- TypeScript strict mode
- Tailwind CSS 3
- CodeMirror 6 via `@uiw/react-codemirror`
- `lucide-react`
- pnpm
- YAML, Prettier HTML, cron-parser and PostCSS for input formats with established grammars
- A Next.js Node route for webhook inboxes, with process-local expiry and no database

Do not introduce FastAPI just because it is familiar. Use a backend only for functionality that truly needs server-side network handling.

## Available tools
- JSON Formatter, JSON Validator, JSON Comparer, JWT Decoder, Base64 Encoder / Decoder, URL Encoder / Decoder
- UUID Generator, JavaScript Regex Tester, Cron Expression Generator
- cURL to Python, JSON to TypeScript, YAML to JSON, SQL Formatter, HTML Formatter, CSS Minifier
- Webhook Inspector

See the registry in `src/lib/tools.ts` and the supported formats and examples in `src/lib/workbench/content.ts`.

## Repository structure
```text
devtoolbox/
├── public/
├── src/
│   ├── app/
│   │   ├── tools/json-formatter/page.tsx
│   │   ├── tools/[slug]/page.tsx
│   │   ├── api/webhooks/[[...path]]/route.ts
│   │   ├── robots.ts and sitemap.ts
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── json-formatter.tsx
│   │   ├── site-header.tsx
│   │   └── tool-directory.tsx
│   └── lib/tools.ts and lib/workbench/
├── tests/
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── postcss.config.js
├── next.config.ts
└── README.md
```

## Important files and behavior
- `src/app/page.tsx`: homepage hero and directory.
- `src/app/layout.tsx`: root layout and global metadata. Set `DEVTOOLBOX_SITE_URL` at build time to enable canonical URLs and a populated sitemap.
- `src/app/globals.css`: global styles and CodeMirror overrides.
- `src/components/site-header.tsx`: navigation.
- `src/components/tool-directory.tsx`: client-side search/category filtering.
- `src/lib/tools.ts`: tool types, categories, and registry.
- `src/app/tools/json-formatter/page.tsx`: JSON tool route and metadata.
- `src/components/json-formatter.tsx`: editor and JSON operations.

JSON formatting uses native `JSON.parse` and `JSON.stringify`. Clipboard uses `navigator.clipboard`; download uses Blob/object URL. User input should remain in the browser and must not be logged or transmitted.

## Run locally
Requirements: Node.js 20.9+ recommended; pnpm through Corepack.

```bash
corepack enable
pnpm install
pnpm dev
```
Open http://localhost:3000.

```bash
pnpm typecheck
pnpm test
pnpm build
pnpm start
```

Inspect `package.json` scripts before using them. Do not rely on deprecated `next lint`; add/configure ESLint deliberately if needed.

## Architecture guidance
### Browser-first tools
Keep JSON tools, JWT decoding, Base64/URL encoding, UUID generation, regex testing, JSON-to-TypeScript, HTML/CSS formatting and most converters client-side. This reduces hosting cost and improves privacy. Consider Web Workers only if large inputs demonstrably block the UI.

### Backend only when required
Webhook Inspector receives external HTTP requests through a bounded Next.js API. It uses in-memory storage and requires a single Node process. Add shared storage only if multi-instance deployment, durable inboxes or accounts become requirements.

Webhook Inspector security requirements:
- short retention and automatic expiry
- request/body size limits and rate limiting
- random, unguessable inbox identifiers
- no arbitrary outbound fetches (SSRF prevention)
- redact authorization headers/secrets
- do not log raw payloads
- safely display untrusted payloads
- deletion/expiry controls and clear privacy warnings

No database at launch. Add one only for a real feature requirement such as accounts, saved workspaces, subscriptions, or persistent webhook history.

## Visual direction
Current Tailwind tokens:
- canvas `#090d16`
- panel `#101725`
- line `#202b3d`
- muted `#91a0b8`
- accent `#7c9cff`
- mint `#62e6bd`

Preserve the restrained dark theme, rounded cards, clear focus states, accessible labels, contrast, and mobile responsiveness. Reuse tokens rather than inventing inconsistent colors.

## SEO and launch readiness
Each tool page should have unique title/description, one clear H1, working tool near the top, useful explanation, examples, supported formats, troubleshooting, privacy explanation, and relevant internal links. Avoid thin doorway pages.

Before launch:
- set `DEVTOOLBOX_SITE_URL` to populate canonical URLs and the sitemap
- add About, Privacy Policy, and Terms pages
- create useful tutorials rather than mass-generated thin pages
- ensure structured data accurately matches visible content
- select hosting and configure production environment
- run dependency/security review

## Monetization
Do not prioritize ads or subscriptions before the tools are useful and traffic exists. Later possibilities: non-intrusive ads, premium batch/workspace features, API access, sponsorships. Keep basic tools accessible. Never use deceptive buttons, forced signup walls, or obstructive ads.

## Quality and testing
Run the workflow tests with `pnpm test` and the browser smoke suite with `pnpm test:browser` against a running app. Add CI for typecheck, tests and build before launch.

JSON Formatter test cases:
- objects, arrays, and primitive JSON values
- empty input and malformed JSON
- trailing commas
- escaped strings and Unicode
- deeply nested and large documents
- clipboard permission denied
- download behavior
- editing input after a previous result (no stale success state)

Security/privacy:
- never send browser-only tool input to a server
- never log user input
- avoid `dangerouslySetInnerHTML` for untrusted data
- distinguish JWT decoding from signature verification
- treat imported/converted text as untrusted

## Launch work remaining
1. Validate all workflows in Chromium and verify external webhook delivery in the target HTTPS environment.
2. Select the canonical domain, deploy to a single Node instance and set the site origin.
3. Publish privacy and terms pages, review dependencies, and submit the sitemap.
4. Use search intent and user feedback to prioritize improvements. See the market and launch strategy in README.

## Instructions for Codex
- Continue in the existing repository; preserve product direction and visual identity.
- Make small coherent changes rather than rewriting the project without reason.
- Before adding a dependency, explain why native APIs/current dependencies are insufficient.
- Do not add backend, database, authentication, or analytics without a concrete requirement.
- Never invent domains, credentials, analytics IDs, deployment status, or metrics.
- Keep TypeScript strict; avoid `any` without a documented reason.
- Every tool needs functional UX, validation/error states, metadata, responsive behavior, and tests before being marked available.
- Update this knowledge base and README when architecture, dependencies, commands, or product decisions change.

**Definition of done:** a tool works end-to-end, handles invalid/edge-case input, is accessible and responsive, has useful unique metadata/content, has core tests, and makes accurate privacy/security claims.
