import type { DeveloperGuide } from "./types";

export const dataGuides: DeveloperGuide[] = [
  {
    slug: "what-is-json",
    reference: { label: "RFC 8259 · JSON syntax and interoperability", href: "https://www.rfc-editor.org/rfc/rfc8259" },
    title: "What Is JSON? Reading an API Response",
    description: "Learn JSON syntax, parse an API response, and preserve types and identifiers when exchanging data between systems.",
    intro: "JSON is a text format for exchanging structured values. An API can return a nested object that a browser reads as JavaScript data while a Python service reads the same response into dictionaries and lists. The format handles serialization. The API contract gives each field its meaning.",
    sections: [
      { title: "Read an inventory response", paragraphs: [
        "An object holds named properties, and an array holds values in order. This inventory response combines both. The item ID is a string so consumers can preserve every digit (including leading zeros). The quantity is a number because it participates in arithmetic. The explicit null means the restock date is unknown.",
        "Property names and strings use double quotes. JSON also supports numbers, booleans and null, and any single value can appear at the root. JSON strings can escape a quote with a backslash and represent a newline as an escaped sequence.",
      ], code: { language: "JSON", source: '{"warehouse":"west","items":[{"id":"000217","quantity":4,"restockOn":null}],"complete":true}' } },
      { title: "Parse the body and check the contract", paragraphs: [
        "When reading an HTTP response, handle the status and inspect the content type before parsing. An authentication redirect or reverse-proxy error can return HTML where your client expects JSON. Once the body parses, verify required properties and types at the boundary. For this endpoint, a valid JSON string is still the wrong response.",
        "Inside a JavaScript client, treat a parsed value as untrusted until you validate it. A type assertion can help the compiler understand a known shape, but it adds no runtime checks. When writing JSON, serialize the value with the language’s library to escape strings consistently.",
      ], code: { language: "JavaScript", source: 'const rawBody = \'{"warehouse":"west","items":[{"id":"000217","quantity":4,"restockOn":null}],"complete":true}\';\nconst payload = JSON.parse(rawBody);\nif (!Array.isArray(payload?.items)) {\n  throw new Error("Inventory response must include items");\n}\nconsole.log(payload.items[0]?.id);', result: '000217' } },
      { title: "Troubleshoot values that change in transit", paragraphs: [
        "A number beyond JavaScript’s safe integer range may round during parsing. Put large identifiers into strings at the producer, before any consumer has a chance to lose precision. Keep identifiers separate from true quantities so arithmetic still behaves predictably.",
        "Duplicate property names produce inconsistent behavior across consumers. A parser may keep the last value, while a stricter validator may reject the document. Use unique keys at the producer and test the exact payload received. Compare parsed structures when whitespace alone should be irrelevant.",
      ] },
    ],
    faq: [["Can JSON contain comments?", "Standard JSON has no comment syntax. JSON with comments and JSON5 are different formats and need compatible parsers."], ["Is JSON Lines the same as one JSON document?", "JSON Lines stores one value per line. A parser for a single JSON document will reject a file containing several adjacent root values."]],
    tools: ["json-formatter", "json-validator", "json-comparer"],
    related: ["json-vs-yaml", "validate-json-online", "compare-json-objects"],
  },
  {
    slug: "json-vs-yaml",
    reference: { label: "YAML 1.2.2 · Core schema", href: "https://yaml.org/spec/1.2.2/" },
    title: "JSON vs YAML: Differences and Use Cases",
    description: "Compare JSON and YAML syntax, type resolution, comments and interoperability using the same deployment configuration.",
    intro: "JSON is a common wire format for APIs. YAML is popular for configuration edited by hand because its indentation and comments make intent visible. Use a small example to test how both formats preserve values before moving a deployment file between them.",
    sections: [
      { title: "Convert a configuration without changing its types", paragraphs: [
        "In this deployment configuration, replicas is a number and release is a string that happens to look numeric. Quoting release in YAML preserves its leading zeros and prevents a loader from treating it as a number. Indentation places both fields under service. A dash starts a sequence entry at the labels indentation level.",
        "Run the YAML example through a converter and compare the output with what the receiving service expects. JSON retains the values and nesting but drops the YAML comment. If the comment explains a deployment decision, keep the YAML source in version control.",
      ], code: { language: "YAML", source: '# The release ID comes from the build pipeline\nservice:\n  replicas: 2\n  release: "0042"\n  labels:\n    - worker\n    - staging', result: '{"service":{"replicas":2,"release":"0042","labels":["worker","staging"]}}' } },
      { title: "Choose based on who reads the source", paragraphs: [
        "Use JSON for web API payloads and generated files when broad parser compatibility matters. Use YAML for hand-maintained configuration if the consuming tool supports the dialect you need. YAML’s block scalars are convenient for long messages, but check whether the scalar preserves line breaks or folds them into spaces.",
        "YAML anchors can reuse values, while JSON serializes each occurrence. Some YAML documents also use non-string mapping keys or custom tags. A JSON object can represent only string keys, so convert custom structures deliberately. For a CI pipeline, validate converted JSON against the deployment schema after parsing.",
      ] },
      { title: "Debug parser disagreement", paragraphs: [
        "When an unquoted value changes type, check the loader and schema. YAML 1.1 implementations commonly interpreted yes and no as booleans. A YAML 1.2 core loader handles those differently. Quote values that must remain literal strings and run the same parser used in production.",
        "In the YAML to JSON tool, release: 0042 produces the number 42. Quoting the digits preserves the string. A converter accepting one document can reject a stream with several documents separated by three dashes. Split it at document boundaries with a YAML-aware tool or use a stream parser. Treat duplicate keys as configuration bugs instead of relying on a loader’s overwrite behavior.",
      ] },
    ],
    faq: [["Can I convert any YAML file to JSON?", "Only its JSON-representable data can be converted directly. Tags, non-string keys, cycles, multiple documents and some numeric values require explicit handling."], ["Does conversion preserve formatting?", "The generated JSON represents values. Keep the original YAML if comments, anchors and source layout matter."]],
    tools: ["yaml-to-json", "json-validator"],
    related: ["what-is-json", "json-to-typescript", "validate-json-online"],
  },
  {
    slug: "validate-json-online",
    reference: { label: "MDN · JSON.parse", href: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/parse" },
    title: "How to Validate JSON Online",
    description: "Find JSON syntax errors, diagnose double serialization, and decide when to validate an API payload against a schema.",
    intro: "When an endpoint rejects a payload, first check the exact bytes it received. JSON validation can isolate a text-format error from an API contract mismatch. That distinction keeps you from rewriting fields when the real problem is a comma or an unexpected response wrapper.",
    sections: [
      { title: "Reproduce the parse failure", paragraphs: [
        "Copy a synthetic version of the raw request body with its punctuation intact. HTTP headers and status lines belong outside the body. Paste the body into the JSON Validator and run Validate JSON. The example fails because the array has a trailing comma.",
        "A parser often reports the first token it cannot accept. Review the token immediately before the reported location too. Here the closing bracket is legal only after a value or on an empty array. Remove the comma and validate again. The result reads “Valid JSON” and “Root type: object”. The three levels are clear: the root is an object, jobs is an array, and its first element is a string.",
      ], code: { language: "Invalid JSON", resultLabel: "After manually removing the trailing comma", source: '{"jobs":["sync",],"dryRun":true}', result: '{"jobs":["sync"],"dryRun":true}' } },
      { title: "A valid result can still reveal a bug", paragraphs: [
        "A result of Root type: string when your API expects an object often means the client serialized a JSON string again. If the body begins with a quote and contains escaped quotes, look for JSON.stringify applied both in your code and in an HTTP wrapper. Fix the serializer boundary to produce one layer.",
        "If the root type is correct but the API complains, check required fields, enum values and nesting against its contract. For example, dryRun set to the string true parses successfully, yet a schema expecting a boolean will reject it. Add runtime schema validation where you ingest the data.",
      ], code: { language: "JavaScript", source: 'const body = JSON.stringify({ jobs: ["sync"], dryRun: true });\nconsole.log(typeof JSON.parse(body));\nconsole.log(typeof JSON.parse(JSON.stringify(body)));', result: "object\nstring" } },
      { title: "Make a regression fixture", paragraphs: [
        "Reduce the failing example to the smallest input that reproduces the issue. Retain any relevant Unicode, escape sequences and type differences while replacing private values. Save both a passing fixture and the former failure case. If the API returns JSON but the editor shows HTML, capture the status and content type before investigating syntax.",
      ] },
    ],
    faq: [["Why does a JavaScript object literal fail?", "Bare keys, single quotes and comments appear in JavaScript source. Standard JSON requires quoted keys and double-quoted strings."], ["Does the validator check duplicate keys?", "It follows JavaScript parsing behavior, which can retain the last property with a repeated name. Use a stricter JSON linter if duplicate names must be rejected."]],
    tools: ["json-validator", "json-formatter", "json-comparer"],
    related: ["what-is-json", "compare-json-objects", "json-to-typescript"],
  },
  {
    slug: "json-to-typescript",
    reference: { label: "TypeScript Handbook · Everyday types", href: "https://www.typescriptlang.org/docs/handbook/2/everyday-types.html" },
    title: "How to Convert JSON to TypeScript",
    description: "Infer a draft TypeScript type from sample JSON, model optional fields and unions, and validate external data at runtime.",
    intro: "A JSON sample can speed up defining the types for an API integration. Use it as evidence about one observed response, then refine the generated type against documentation and additional fixtures. A separate runtime check protects the boundary where data enters your program.",
    sections: [
      { title: "Generate a draft from one representative payload", paragraphs: [
        "Paste this payload into JSON to TypeScript and generate the editable Root type. The nested object becomes a nested type and the tags array becomes a string array. Rename Root to something tied to the endpoint, such as DeploymentResponse, and keep the example close to its tests.",
        "A generator can infer primitive types, but it cannot infer that state is restricted to two values. For this sample the generator emits state as string and requires labels. The type below narrows state and makes labels optional by hand. Check the contract before narrowing it. If the API explicitly documents running and stopped, use a literal union rather than guessing from a single response.",
      ], code: { language: "JSON", source: '{"id":"deploy-42","state":"running","labels":{"team":"ops"},"tags":["staging"]}' } },
      { title: "Model missing values and empty arrays", paragraphs: [
        "If labels may be absent, mark it optional. If it is always present but can be null, use a union with null. Those choices affect the checks callers must perform before accessing team. Keep them distinct when the API treats them differently.",
        "An empty array cannot tell a generator the allowed element type. Start from the item definition in your schema or use a fixture with at least one item. Mixed arrays may lead to a wide union. A discriminated union is easier to use when each variant has a predictable state or kind field and a different set of required properties.",
      ], code: { language: "TypeScript", source: 'type DeploymentResponse = {\n  id: string;\n  state: "running" | "stopped";\n  labels?: { team: string };\n  tags: string[];\n};' } },
      { title: "Keep runtime checks at the network boundary", paragraphs: [
        "Assign the result of JSON parsing to unknown and validate it with a runtime schema or explicit type guard before using it. A cast such as response as DeploymentResponse changes what the compiler assumes. It cannot stop a server from returning an error envelope or incorrect value.",
        "Run fixtures through the same parser that production uses. Include an unexpected enum value, a missing required ID and a null labels value if your contract rejects null. Decide whether you want to reject additional fields or allow them for forward compatibility.",
      ] },
    ],
    faq: [["Should I use an interface or type alias?", "Either can describe a simple object. A type alias also expresses unions directly. Follow the conventions of the consuming codebase."], ["Does an ISO date string become Date?", "A JSON date remains a string until application code validates and parses it. Model the wire format as a string."]],
    tools: ["json-to-typescript", "json-validator"],
    related: ["what-is-json", "validate-json-online", "json-vs-yaml"],
  },
  {
    slug: "compare-json-objects",
    reference: { label: "RFC 6901 · JSON Pointer", href: "https://www.rfc-editor.org/rfc/rfc6901" },
    toolExample: { slug: "json-comparer", label: "Compare the two JSON examples", task: "to see which paths changed and how each value changed." },
    title: "How to Compare JSON Objects",
    description: "Compare parsed JSON values, interpret JSON Pointer paths, and handle array ordering, missing fields and numeric precision.",
    intro: "A line diff is useful for source files, but JSON responses often reorder object keys or change indentation without changing the data. A structural comparison highlights value changes. Decide how your application interprets array order and absent fields before you use the result as a regression signal.",
    sections: [
      { title: "Compare two fixture revisions", paragraphs: [
        "Paste the first document as Original and the second as Updated. The change to active appears at /feature/active, and sampleRate is an addition. The key order is irrelevant. A structural comparison keeps a formatting-only save from overwhelming the review.",
        "The path uses JSON Pointer. A slash separates segments, while ~1 represents a slash inside a property name and ~0 represents a literal tilde. When reporting a difference, include both the path and the direction so the reader knows which fixture contains the field.",
      ], code: { language: "JSON documents (before, then after)", source: '{"feature":{"active":false,"scope":"team"}}\n{"feature":{"scope":"team","active":true,"sampleRate":0.25}}', result: 'Changed /feature/active: false → true\nAdded /feature/sampleRate: 0.25' } },
      { title: "Decide whether indexes or keys define identity", paragraphs: [
        "A positional comparison treats array elements as ordered. Inserting a new record at the front can make every later index appear changed. If your API defines order as significant, such as search rank or pipeline steps, preserve it and examine those changes.",
        "If an array represents a set of records with stable IDs, compare copies sorted by ID, or index the records by ID before comparing. Check for duplicates first because an object keyed by a repeated ID can overwrite data. Use a consistent ordering that matches the identifier type and keep the original fixture for debugging.",
      ] },
      { title: "Distinguish absence from a present value", paragraphs: [
        "An omitted property and one set to null have different meanings in many APIs. An omitted field may leave a value unchanged in a patch while null clears it. Compare exact types as well: the string 2 and number 2 are distinct. Try comparing {\"id\":9007199254740992} with {\"id\":9007199254740993}. JavaScript rounds both values to the same number. The comparer stops with a precision warning. Quote each ID in the original documents and compare again to see a change at /id.",
        "Before drawing conclusions, validate both documents. Keep a raw copy when duplicate keys or precision seem relevant because the parser may have normalized those details before comparison.",
      ] },
    ],
    faq: [["Does it ignore whitespace inside a string?", "Whitespace inside a string is part of the value. Formatting around JSON tokens can be ignored without changing that string."], ["Why is a full new object shown as one addition?", "Reporting its path once keeps the change list readable. Inspect the added value to see the nested fields it contains."]],
    tools: ["json-comparer", "json-formatter", "json-validator"],
    related: ["validate-json-online", "what-is-json", "json-to-typescript"],
  },
];
