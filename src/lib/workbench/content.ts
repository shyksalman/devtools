import { curlSample, jwtSample } from "./samples";

export type ToolContent = {
  title: string;
  searchTitle?: string;
  description: string;
  intro?: string;
  inputLabel: string;
  action: string;
  sample: string;
  extension?: string;
  usage: string;
  limits: string;
  related: string[];
};

export const toolContent: Record<string, ToolContent> = {
  "json-validator": {
    title: "JSON Validator & Syntax Checker",
    searchTitle: "JSON Validator & Syntax Checker Online",
    description: "Check JSON syntax in your browser. See the parser’s error message for invalid JSON or the root type for valid JSON.",
    intro: "Paste JSON to check whether it parses. If it’s valid, you see the root type. If it isn’t, you see the parser’s error message. Everything runs in your browser and your input stays on this device.",
    inputLabel: "JSON", action: "Validate JSON", sample: '{"status":"ok","items":[1,2,3]}',
    usage: "Paste one JSON value and select Validate JSON. A passing result identifies the top-level type. Arrays, strings, booleans, numbers and null are valid JSON values.",
    limits: "Validation checks syntax. Application-specific rules require a separate schema.",
    related: ["json-formatter", "json-comparer", "yaml-to-json"],
  },
  "json-comparer": {
    title: "JSON Compare & Diff Tool",
    searchTitle: "JSON Compare & Diff Tool Online",
    description: "Compare two JSON documents online. Find added, removed and changed values while ignoring key order and whitespace. Free browser-based JSON comparison.",
    intro: "Paste an original and an updated JSON document to see exactly what changed: which values were added, removed or modified, listed by JSON Pointer path with before and after values. Object key order and whitespace are ignored, so reformatting doesn’t show up as a change. Everything runs in your browser.",
    inputLabel: "", action: "", sample: "",
    usage: "Paste your original JSON on the left and the updated JSON on the right. Select Compare JSON to highlight differences in both documents, then filter by added, removed or changed. Result paths use JSON Pointer. For example, /items/0/name refers to the first item’s name.",
    limits: "Object key order and whitespace are ignored. Each input supports up to 1,000,000 characters. The first 250 differences per category are shown. Quote large identifiers to avoid numeric rounding. Array items are compared by position, so reordering an array may show multiple changes. An entirely added or removed object counts once at its path.",
    related: ["json-formatter", "json-validator", "json-to-typescript"],
  },
  "jwt-decoder": {
    title: "JWT Decoder",
    searchTitle: "JWT Decoder Online: Header, Claims & Expiry",
    description: "Decode a JWT in your browser to read its header and claims, with numeric iat, nbf and exp shown as UTC. It does not verify signatures. Nothing is uploaded.",
    intro: "Paste a three-part JWT to read its header and claims. Numeric iat, nbf and exp claims are shown as UTC timestamps when they represent valid dates. Decoding does not verify the signature. Everything runs in your browser and your input stays on this device.",
    inputLabel: "Compact JWT", action: "Decode JWT", sample: jwtSample, extension: "json",
    usage: "Paste a three-part token and decode it. Inspect the algorithm in the header and claims such as sub, iat, nbf and exp in the payload.",
    limits: "Decoding does not verify the signature or establish that a token is trusted. The example is unsigned. Encrypted five-part tokens require decryption and are unsupported.",
    related: ["base64", "json-formatter", "json-validator"],
  },
  base64: {
    title: "Base64 Encoder and Decoder",
    searchTitle: "Base64 Encode & Decode Online (UTF-8, Base64URL)",
    description: "Encode UTF-8 text to Base64 or Base64URL and decode it back, including accented characters. Copy or download the result. Runs in your browser.",
    intro: "Encode UTF-8 text as standard Base64 or Base64URL, or decode a Base64 string back to text. Choose the alphabet your API expects. Everything runs in your browser and your input stays on this device.",
    inputLabel: "Text or Base64", action: "Convert Base64", sample: "café",
    usage: "Select Encode for plain text or Decode for Base64. Choose Base64URL for the alphabet used by JWTs and URL-safe encodings. Wrapped Base64 with spaces and newlines is accepted.",
    limits: "The decoder displays UTF-8 text. Base64 encodes data and provides no confidentiality. Binary payloads require a separate file workflow.",
    related: ["url-encoder", "jwt-decoder", "json-formatter"],
  },
  "url-encoder": {
    title: "URL Encoder and Decoder",
    description: "Encode URL components or decode percent escapes in your browser. Use form-field mode when spaces are represented by plus signs.",
    inputLabel: "URL component", action: "Convert URL text", sample: "café & tea + ice",
    usage: "Encode a single value before placing it in a query or path. Select Form field when working with application/x-www-form-urlencoded data, where a plus sign represents a space.",
    limits: "In URL component mode a literal plus remains a plus during decoding. Encode a complete URL only when it is itself a query value, such as a redirect target.",
    related: ["base64", "curl-to-python", "regex-tester"],
  },
  "uuid-generator": {
    title: "UUID v4 Generator",
    searchTitle: "UUID v4 Generator Online – Random & Bulk UUIDs",
    description: "Generate random UUID v4 values online using a secure browser-based generator. Create multiple UUIDs and copy your results.",
    intro: "Generate one UUID v4 or a batch of up to 100 for fixtures and test records. Copy them as a newline-separated list. Generation runs in your browser and uses its secure random generator.",
    inputLabel: "Number of UUIDs", action: "Generate UUIDs", sample: "3",
    usage: "Enter a quantity from 1 to 100. Copy the generated UUIDs as a newline-separated list for test data or identifiers.",
    limits: "UUIDs use the browser’s cryptographically secure random generator. Generation requires HTTPS or localhost.",
    related: ["json-formatter", "regex-tester", "cron-generator"],
  },
  "regex-tester": {
    title: "JavaScript Regex Tester",
    searchTitle: "JavaScript Regex Tester: Matches & Capture Groups",
    description: "Test a JavaScript regular expression against sample text and see matches, positions and capture groups. Runs in your browser. Slow patterns are stopped.",
    intro: "Enter a JavaScript regular expression and test text to see matches, their positions and capture groups. Patterns that take too long are stopped in a background worker. Everything runs in your browser and your input stays on this device.",
    inputLabel: "Test text", action: "Test regex", sample: "Order #402\nOrder #1138", extension: "json",
    usage: "Enter a pattern without surrounding slashes. Use g to list repeated matches, i for case-insensitive matching and m to apply line anchors to each line.",
    limits: "Results use JavaScript RegExp syntax and UTF-16 positions. Each run reports up to 1,000 matches, with a separate limit on captured text. Patterns that take too long are stopped in a background worker.",
    related: ["url-encoder", "json-validator", "uuid-generator"],
  },
  "cron-generator": {
    title: "Cron Expression Generator",
    searchTitle: "Cron Expression Generator & Next Run Preview",
    description: "Pick a preset or type a five-field cron expression and preview the next five run times in UTC or any IANA time zone. Runs in your browser.",
    intro: "Pick a preset or type a five-field cron expression, choose a time zone, and preview the next five times it will run. Use it to check a schedule before you deploy the job. Everything runs in your browser and your input stays on this device.",
    inputLabel: "Cron expression", action: "Preview schedule", sample: "0 9 * * MON-FRI",
    usage: "Pick a preset or enter minute, hour, day of month, month and weekday. Preview the schedule in UTC or specify an IANA time zone such as America/New_York.",
    limits: "The preview uses five fields and rejects a seconds field, aliases such as @daily, and Quartz expressions containing ? or #. Some five-field extensions such as L are accepted. Confirm the time zone and syntax on the scheduler that runs the job.",
    related: ["regex-tester", "uuid-generator", "json-validator"],
  },
  "curl-to-python": {
    title: "Convert cURL to Python Requests",
    searchTitle: "cURL to Python Converter – Generate Requests Code",
    description: "Convert supported cURL commands to Python requests code online. Handle GET, POST, headers and JSON bodies in a browser-based converter.",
    intro: "Paste a literal cURL command to get Python requests code with its method, URL, headers and body. The converter only turns text into code and never sends the request. Everything runs in your browser and your input stays on this device.",
    inputLabel: "cURL command", action: "Convert to Python", extension: "py",
    sample: curlSample,
    usage: "Paste a cURL command copied from a terminal or browser Network panel. Review the generated Python and install requests in your Python environment before running it.",
    limits: "Supports one HTTP URL, headers, literal data, basic auth, cookies and redirects. Shell expansions, files, multipart forms and unsupported flags produce errors. Review any credentials before sharing the output.",
    related: ["url-encoder", "json-formatter", "webhook-inspector"],
  },
  "json-to-typescript": {
    title: "JSON to TypeScript Converter",
    searchTitle: "JSON to TypeScript Converter Online",
    description: "Paste a JSON sample and generate a TypeScript type for nested objects and arrays. Copy or download it. Runs in your browser, nothing is uploaded.",
    intro: "Paste a JSON sample to generate a TypeScript type for its nested objects and arrays. Copy or download the result, then refine optional fields and unions by hand. Everything runs in your browser and your input stays on this device.",
    inputLabel: "JSON example", action: "Generate TypeScript", extension: "ts",
    sample: '{"id":1,"label":"demo","tags":["api","test"],"metadata":null}',
    usage: "Paste an example payload and copy the generated Root type into your project. The tool quotes property names and infers a union from different array members.",
    limits: "The type reflects the example alone. Add optional properties by hand where needed. Empty arrays become Array<unknown>. Values deeper than 40 levels are rejected. The generated type provides compile-time checks.",
    related: ["json-validator", "json-formatter", "yaml-to-json"],
  },
  "yaml-to-json": {
    title: "YAML to JSON Converter",
    description: "Convert one YAML 1.2 document to indented JSON in your browser. Inspect the converted values or see a parsing error for invalid YAML.",
    inputLabel: "YAML document", action: "Convert to JSON", extension: "json",
    sample: "service: toolbox\nreplicas: 2\nrelease: \"0042\"\nfeatures:\n  - browser-only\n  - no-signup",
    usage: "Paste a YAML document from a configuration file and convert it. Lists and mappings become arrays and objects. Quote version numbers and identifiers if their spelling matters.",
    limits: "Accepts one document with string mapping keys. Duplicate keys, unsupported tags, excessive alias expansion and integers beyond the safe range produce errors.",
    related: ["json-formatter", "json-validator", "json-to-typescript"],
  },
  "sql-formatter": {
    title: "SQL Formatter",
    searchTitle: "SQL Formatter Online: Format and Beautify SQL",
    description: "Format SQL online: uppercase common keywords and put clauses such as SELECT, FROM and WHERE on separate lines. Copy or download. Runs in your browser.",
    intro: "Paste a SQL statement to uppercase common keywords and put its top-level clauses on separate lines so it is easy to read and review. Copy or download the result. Everything runs in your browser and your input stays on this device.",
    inputLabel: "SQL statement", action: "Format SQL", extension: "sql",
    sample: "select id, email from customers where active = true order by id desc;",
    usage: "Paste a query to separate top-level clauses such as SELECT, FROM, WHERE and ORDER BY. The formatter preserves quoted strings and identifiers.",
    limits: "Formats common SQL syntax without running or validating a query against a database. Review vendor-specific procedural SQL before using the result.",
    related: ["json-formatter", "regex-tester", "html-formatter"],
  },
  "html-formatter": {
    title: "HTML Formatter & Beautifier",
    searchTitle: "HTML Formatter Online – Beautify & Indent HTML",
    description: "Format and indent HTML markup online. Beautify HTML fragments and documents and make your code easier to read in your browser.",
    intro: "Paste an HTML document or fragment to indent it so the element nesting is easy to read. The formatter accounts for whitespace-sensitive markup. It skips internal formatting of embedded JavaScript and CSS, though their surrounding indentation can change. Everything runs in your browser and your input stays on this device.",
    inputLabel: "HTML markup", action: "Format HTML", extension: "html",
    sample: '<main><article><h1>Release notes</h1><p>Version 2 is ready.</p></article></main>',
    usage: "Paste a document or fragment to see readable nesting and line breaks. Copy the formatted source back into your editor.",
    limits: "The tool displays source as text. It skips internal formatting of embedded JavaScript and CSS.",
    related: ["css-minifier", "json-formatter", "url-encoder"],
  },
  "css-minifier": {
    title: "CSS Minifier",
    searchTitle: "CSS Minifier Online: Minify CSS for Smaller Files",
    description: "Minify CSS by removing layout whitespace and ordinary standalone comments while keeping meaningful spaces, marked notices and source-map comments. Runs in your browser.",
    intro: "Paste a stylesheet to remove layout whitespace and ordinary standalone comments. Spaces that carry meaning, such as the descendant selector in .card .title, are kept, along with marked notices and source-map comments. Everything runs in your browser and your input stays on this device.",
    inputLabel: "CSS stylesheet", action: "Minify CSS", extension: "css",
    sample: ".card {\n  color: white;\n  padding: 1rem;\n}\n@media (width >= 600px) {\n  .card { padding: 2rem; }\n}",
    usage: "Paste a stylesheet to remove layout whitespace, redundant final semicolons and ordinary standalone comments. Download the result as CSS.",
    limits: "This is whitespace minification. It preserves selector and value text where spacing can be significant. Use /*! … */, @license or @preserve to mark a notice for retention. Unmarked standalone comments are removed. Source-map directives are kept.",
    related: ["html-formatter", "json-formatter", "regex-tester"],
  },
  "webhook-inspector": {
    title: "Webhook Inspector",
    searchTitle: "Webhook Inspector & Tester Online",
    description: "Test webhooks with a temporary callback URL. Inspect incoming methods, selected headers and bodies in a server-side inbox that expires after 30 minutes.",
    inputLabel: "", action: "", sample: "",
    usage: "Create an inbox, send a sample event or give its callback URL to a test sender. Refresh the inbox to inspect the method, selected headers and request body.",
    limits: "Each inbox lasts up to 30 minutes and holds the 20 most recent requests. Use synthetic test data. A restart or a request reaching a different server instance can make the inbox unavailable sooner. Delete it when finished.",
    related: ["json-formatter", "curl-to-python", "json-validator"],
  },
};
