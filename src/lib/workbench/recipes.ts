import { toolContent } from "./content";
import { comparisonSamples, formatterSample, webhookSample } from "./samples";

type Recipe = {
  purpose: string;
  why: string;
  steps: [string, string, string];
  input: string;
  output: string;
};

export const toolRecipes: Record<string, Recipe> = {
  "json-formatter": {
    purpose: "Reindent parsed JSON for reading, compact it for transport, or remove trailing commas with Correct JSON.",
    why: "A readable inventory response makes it easier to spot which records are missing fields. A compact version fits into fixtures or a one-line log entry.",
    steps: ["Paste one JSON document into Input or load the sample.", "Choose Format JSON for indentation, Minify for compact output, or Correct JSON when trailing commas are the issue.", "Review the status and output before copying or downloading."],
    input: formatterSample,
    output: '{\n  "id": "sku-42",\n  "stock": [\n    3,\n    8\n  ]\n}',
  },
  "json-validator": {
    purpose: "Parse one JSON value and report its root type or the parser’s syntax error.",
    why: "Check the exact body before debugging a service’s schema or application logic. A valid string root where an object was expected can expose double serialization.",
    steps: ["Paste the body without HTTP headers.", "Select Validate JSON.", "Check the root type or fix the reported syntax and run it again."],
    input: toolContent["json-validator"].sample,
    output: "Valid JSON\nRoot type: object",
  },
  "json-comparer": {
    purpose: "Compare parsed values and highlight added, removed or changed paths in two JSON documents.",
    why: "Use it to check a fixture before and after a migration without counting whitespace and reordered object keys as data changes.",
    steps: ["Paste the baseline into Original JSON and the new version into Updated JSON.", "Select Compare JSON and choose a change filter if needed.", "Read the JSON Pointer and before/after values. Use Edit inputs to make another comparison."],
    input: "Original: " + comparisonSamples[0] + "\nUpdated: " + comparisonSamples[1],
    output: 'Changed /version: 1 → 2\nAdded /tools/2: "compare"\nRemoved /legacy: true\nAdded /privacy: "local"',
  },
  "jwt-decoder": {
    purpose: "Display the compact token’s JSON header and claims, with readable UTC values for numeric date claims.",
    why: "When a service rejects a test token, inspecting its audience and expiration helps distinguish configuration problems from time-related failures.",
    steps: ["Load the unsigned sample or paste a synthetic three-part JWT.", "Choose Decode JWT and inspect header, payload and claimDatesUtc.", "Verify signature and claims independently in the consuming service before trusting the token."],
    input: toolContent["jwt-decoder"].sample,
    output: 'sub: "demo-user"\nexp (UTC): 2030-03-17T17:46:40.000Z\nsignatureVerified: false',
  },
  base64: {
    purpose: "Convert UTF-8 text to standard Base64 or Base64URL and recover UTF-8 text from the encoded form.",
    why: "Check a text transport fixture when a service disagrees on alphabet, padding or Unicode encoding.",
    steps: ["Choose Encode for plain text or Decode for an encoded string.", "Select Standard Base64 or Base64URL according to the receiving format.", "Run Convert Base64 and check the result before passing it to another system."],
    input: toolContent["base64"].sample,
    output: "Y2Fmw6k=",
  },
  "url-encoder": {
    purpose: "Apply or remove percent escapes for a URL component or a form field.",
    why: "Encoding a query value keeps an embedded ampersand and plus sign from being interpreted as query syntax or a space.",
    steps: ["Paste one value, without the surrounding parameter name or equals sign.", "Select Encode or Decode and choose URL component or Form field.", "Run Convert URL text and place the result in the intended component."],
    input: toolContent["url-encoder"].sample,
    output: 'caf%C3%A9%20%26%20tea%20%2B%20ice',
  },
  "uuid-generator": {
    purpose: "Generate a newline-separated batch of random version 4 UUIDs in a secure browser context.",
    why: "Allocate identifiers for fixtures before creating references between records, especially when several generators build data independently.",
    steps: ["Open the tool on HTTPS or localhost.", "Enter a count from 1 to 100 and select Generate UUIDs.", "Copy the resulting list into your fixtures, keeping stable values when tests assert exact output."],
    input: toolContent["uuid-generator"].sample,
    output: "Example results (change each run):\n550e8400-e29b-41d4-a716-446655440000\n3b12f1df-5232-4804-897e-917bf397618a\nf47ac10b-58cc-4372-a567-0e02b2c3d479",
  },
  "regex-tester": {
    purpose: "Run a JavaScript regular expression in a bounded worker and show matches, offsets and captured values.",
    why: "Test a parser against positive and negative log lines before using it in a script that processes a larger file.",
    steps: ["Enter the pattern without slash delimiters.", "Choose flags and paste a fixture with both matches and near misses.", "Select Test regex and inspect the groups and offsets."],
    input: "Pattern: Order #(?<id>\\d+)\nFlags: g\nText: " + toolContent["regex-tester"].sample,
    output: 'Captured id values: "402", "1138"',
  },
  "cron-generator": {
    purpose: "Parse a five-field schedule and preview its next five matches in the chosen timezone.",
    why: "Confirm that a scheduled report starts on the intended weekdays and at the intended local time before deploying the job.",
    steps: ["Select a preset or type a five-field cron expression.", "Enter UTC or the IANA timezone used by your scheduler.", "Select Preview schedule and compare the listed dates with your expected cadence."],
    input: toolContent["cron-generator"].sample + "\nTime zone: UTC",
    output: 'Next five weekdays at 09:00 UTC. Dates depend on the preview time.',
  },
  "curl-to-python": {
    purpose: "Translate supported literal cURL arguments into a Python requests snippet without executing it.",
    why: "Use a representative HTTP request as a starting point when moving a terminal fixture into an integration test.",
    steps: ["Paste a literal cURL command with synthetic values.", "Select Convert to Python.", "Review method, URL, timeout, headers, body and redirects before running the snippet in your environment."],
    input: toolContent["curl-to-python"].sample,
    output: 'import requests\n\nresponse = requests.request(\n    "POST",\n    "https://example.com/api/items",\n    headers={"Accept":"application/json","Content-Type":"application/json"},\n    data="{\\"name\\":\\"demo\\"}".encode("utf-8"),\n    allow_redirects=False,\n    timeout=30,\n)\nprint(response.status_code)\nprint(response.text)',
  },
  "json-to-typescript": {
    purpose: "Infer a draft type alias for one JSON sample, including nested properties and inferred array element types.",
    why: "Start modeling a new API without typing every observed field by hand. Review optional fields and other response variants before using the type.",
    steps: ["Paste a representative JSON body without secrets.", "Select Generate TypeScript and copy the Root type.", "Rename it and refine nullability, optional keys and unions against your contract."],
    input: toolContent["json-to-typescript"].sample,
    output: 'export type Root = {\n  "id": number;\n  "label": string;\n  "tags": Array<string>;\n  "metadata": null;\n};',
  },
  "yaml-to-json": {
    purpose: "Parse a YAML 1.2 document and serialize its JSON-compatible data as formatted JSON.",
    why: "Inspect how a hand-edited deployment configuration represents numbers, strings and nested values before handing it to a JSON consumer.",
    steps: ["Paste one YAML document with consistent indentation.", "Choose Convert to JSON and read any parser error.", "Verify the output types, especially for identifiers that should remain strings."],
    input: toolContent["yaml-to-json"].sample,
    output: '{\n  "service": "toolbox",\n  "replicas": 2,\n  "release": "0042",\n  "features": [\n    "browser-only",\n    "no-signup"\n  ]\n}',
  },
  "sql-formatter": {
    purpose: "Normalize common keyword casing and separate top-level clauses for a readable SQL statement.",
    why: "Clear clause boundaries help reviewers distinguish a filter from a result ordering or grouping change.",
    steps: ["Paste a SQL statement without log prefixes.", "Choose Format SQL and inspect the line breaks.", "Review the diff against your source and test database-specific syntax in your development environment."],
    input: toolContent["sql-formatter"].sample,
    output: 'SELECT id, email\nFROM customers\nWHERE active = true\nORDER BY id DESC;',
  },
  "html-formatter": {
    purpose: "Format HTML source into a readable document or fragment with clearer element nesting.",
    why: "Indentation helps expose a misplaced container in a rendered response while keeping the original markup available for comparison.",
    steps: ["Paste a document or fragment as source text.", "Choose Format HTML and review the indentation.", "Compare the original and formatted rendering when inline whitespace matters."],
    input: toolContent["html-formatter"].sample,
    output: '<main>\n  <article>\n    <h1>Release notes</h1>\n    <p>Version 2 is ready.</p>\n  </article>\n</main>',
  },
  "css-minifier": {
    purpose: "Remove removable layout whitespace and ordinary standalone comments from parsed CSS.",
    why: "Generate a compact fixture or distribution artifact while keeping the editable stylesheet readable.",
    steps: ["Paste a valid stylesheet.", "Choose Minify CSS, then inspect the result for meaningful spaces and preserved comments.", "Download the compact revision and compare it in a representative page."],
    input: toolContent["css-minifier"].sample,
    output: '.card{color:white;padding:1rem}@media (width >= 600px){.card{padding:2rem}}',
  },
  "webhook-inspector": {
    purpose: "Create a temporary HTTP callback and show the method, arrival time, selected headers and text body of captured requests.",
    why: "Separate delivery failures from parsing or application failures by checking whether a synthetic event reached a test endpoint.",
    steps: ["Choose Create inbox and keep the callback URL private.", "Choose Send sample, or send your own small synthetic test request to the callback.", "Inspect the capture, refresh after external events, then delete the inbox when finished."],
    input: "POST with Content-Type: application/json\n" + webhookSample,
    output: "Captured method: POST\nContent-Type: application/json\nBody: " + webhookSample,
  },
};
