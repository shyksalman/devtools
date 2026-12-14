import type { DeveloperGuide } from "./types";

export const operationsGuides: DeveloperGuide[] = [
  {
    slug: "uuid-in-python",
    reference: { label: "Python standard library · uuid", href: "https://docs.python.org/3/library/uuid.html" },
    toolExample: { slug: "uuid-generator", label: "Generate a batch of UUIDs", task: "to seed test records before writing the Python version." },
    title: "How to Generate UUIDs in Python",
    description: "Generate and validate UUID v4 values with Python’s standard library and choose stable IDs for fixtures when needed.",
    intro: "UUIDs let producers assign record identifiers without coordinating a central counter. Python’s uuid module generates random version 4 identifiers and parses UUID text. Use the version that matches your API and keep stable IDs wherever a test depends on them.",
    sections: [
      { title: "Generate values with the standard library", paragraphs: [
        "Use uuid4() to create an independent value. Keep the UUID object while working in Python and call str() when serializing it for a JSON API. The canonical representation uses five groups of hexadecimal digits. In a UUID v4, the first character of the third group is 4.",
        "A generated ID is useful for a temporary record or event sent by multiple workers. Create it once when the logical event is created and persist it alongside that event. A retry should reuse the same ID when the receiver uses it for deduplication.",
      ], code: { language: "Python", source: 'from uuid import UUID, uuid4\n\nevent_id = uuid4()\npayload = {"eventId": str(event_id)}\nparsed = UUID(payload["eventId"])\nassert parsed == event_id\nassert parsed.version == 4' } },
      { title: "Give fixtures stable identifiers", paragraphs: [
        "Generate a few UUIDs once and save them in the fixture if tests compare exact JSON output. Random values inside snapshot tests produce unrelated diffs. A test that checks only shape or uniqueness can generate fresh IDs and assert their properties instead.",
        "UUID v5 derives a stable value from a namespace and a name. It can be useful for mapping an external record to a repeatable internal ID. Agree on the namespace and normalize names consistently. Changing case or Unicode normalization changes the input and therefore the resulting ID.",
      ], code: { language: "Python", source: 'from uuid import NAMESPACE_URL, uuid5\n\nidentifier = uuid5(NAMESPACE_URL, "https://example.com/items/42")\nassert identifier.version == 5\nassert identifier == uuid5(NAMESPACE_URL, "https://example.com/items/42")' } },
      { title: "Handle invalid IDs at the boundary", paragraphs: [
        "UUID(text) can raise ValueError for malformed input. Parse it where you read the request and check its version only if your contract requires one. Avoid passing version=4 as a validation shortcut because that argument can set version bits rather than checking the supplied value.",
        "A database uniqueness constraint still matters. It catches accidental reuse and repeated imports even if random collisions are unlikely. Use a separate timestamp to sort records by creation time.",
      ] },
    ],
    faq: [["Is a UUID a secret?", "An identifier identifies a record. Use authentication and authorization to decide who can access it."], ["Can I generate a batch here?", "The UUID generator produces up to 100 random v4 identifiers as newline-separated text."]],
    tools: ["uuid-generator", "json-formatter"],
    related: ["what-is-json", "inspect-debug-webhooks"],
  },
  {
    slug: "cron-expressions",
    reference: { label: "Linux manual · crontab(5)", href: "https://man7.org/linux/man-pages/man5/crontab.5.html" },
    title: "Understanding Cron Expressions",
    description: "Read five-field cron syntax, preview schedules in a chosen timezone, and troubleshoot weekdays and daylight saving changes.",
    intro: "A cron expression describes which calendar times match a schedule. It helps to translate each field independently, then compare the complete schedule with upcoming dates in the timezone where the job will actually run.",
    sections: [
      { title: "Read the expression from left to right", paragraphs: [
        "In a five-field crontab the fields are minute, hour, day of month, month and day of week. An asterisk means every allowed value for that field. Commas list values, a hyphen marks a range and a slash introduces a step within the field.",
        "The first expression runs at 09:30 Monday through Friday in the scheduler’s timezone. The second matches minutes 0, 15, 30 and 45 in every hour. Neither expression describes a delay after the previous run. If a job takes 20 minutes, the second trigger may arrive while it is still running.",
      ], code: { language: "Cron", source: '30 9 * * MON-FRI\n*/15 * * * *' } },
      { title: "Check the next runs in the actual timezone", paragraphs: [
        "Start just before 09:30 in America/New_York on Friday 7 March 2025. The next five weekday matches are March 7, 10, 11, 12 and 13. Friday is 14:30 UTC. After the Sunday clock change, each remaining match is 13:30 UTC. For a report scheduled at 09:30 local time, the UTC equivalent changes when daylight saving time starts or ends. When your requirement is a fixed UTC time, configure UTC in the scheduler and document that choice.",
        "A local time during a spring clock change may not exist, and a fall change can repeat an hour. Review the scheduler’s documented behavior and test across both dates. Decide separately how the job handles overlap or missed runs after downtime.",
      ] },
      { title: "Watch for scheduler dialect differences", paragraphs: [
        "Some schedulers add seconds, accept names or aliases, or require a special character in one day field. An expression copied from Quartz may not fit a Unix-style scheduler. Confirm field count and timezone before deploying a converted expression.",
        "If both the day of month and day of week are restricted, verify how your scheduler combines them. Many traditional cron implementations match either day field. That can surprise someone who expects a job to run only when both match. Compare expected calendar dates with the actual next runs.",
      ] },
    ],
    faq: [["How do I run twice an hour?", "Use 0,30 * * * * for the top and half of each hour."], ["Where do I set the command?", "The expression is the schedule. Your scheduler or crontab entry separately determines the command, environment, user and timezone."]],
    tools: ["cron-generator"],
    related: ["inspect-debug-webhooks", "regex-beginner-guide"],
  },
  {
    slug: "curl-to-python",
    reference: { label: "curl manual · Request options", href: "https://curl.se/docs/manpage.html" },
    toolExample: { slug: "curl-to-python", label: "Convert a sample command", task: "and check how its headers and body appear in Python." },
    title: "How to Convert cURL Commands to Python",
    description: "Translate a cURL request into Python requests code while preserving the method, JSON body, headers and redirect behavior.",
    intro: "A cURL command copied from documentation is a useful reference when building a Python integration. Translate the HTTP request it represents, including method, URL, body and redirects. Treat shell behavior and local files as separate concerns.",
    sections: [
      { title: "Port a small JSON request", paragraphs: [
        "This command posts a JSON object. In Python, requests accepts the corresponding dictionary through json= and serializes it with a JSON content type. Keep the example on a placeholder host when documenting the conversion. Adapt the endpoint inside your own test environment.",
        "Use an explicit timeout and handle unsuccessful responses. In this example the redirect option is disabled to match cURL’s usual behavior without -L. In an integration, decide whether following a redirect is expected, especially when a request can change state.",
      ], code: { language: "Shell · original request", resultLabel: "Python · equivalent JSON fields", source: `curl 'https://example.com/api/items' --json '{"name":"demo"}'`, result: `import requests

response = requests.post(
    "https://example.com/api/items",
    headers={"Accept": "application/json"},
    json={"name": "demo"},
    timeout=10,
    allow_redirects=False,
)
response.raise_for_status()` } },
      { title: "Choose json, data or files based on the original request", paragraphs: [
        "A JSON dictionary fits json=. A literal body or form fields belong in data=, with headers chosen to match the original content type. A multipart upload uses files= and needs an explicit file read in Python. For this example, json= may insert a space after the colon. The converter uses data= with the literal UTF-8 body so byte-sensitive tests can preserve the original spelling.",
        "A command containing shell variables, command substitutions or @file depends on the environment that executes it. The browser converter accepts literal arguments. Replace environment-dependent pieces with synthetic examples while you convert, then load them explicitly in the Python script.",
      ] },
      { title: "Troubleshoot a request that changes behavior", paragraphs: [
        "Compare the request method and destination first. Then check the body format, content type and redirect settings. A successful connection with a 400 response often points to a contract mismatch. The response body may identify the field that failed validation.",
        "Commands copied from the Network panel may include session cookies, bearer tokens and one-time headers. Redact those values from examples and use scoped test credentials through your normal secret management workflow. Keep output containing raw credentials private.",
      ] },
    ],
    faq: [["Does the converter send the request?", "It generates code in the browser. Executing the Python snippet sends the request."], ["What if the server responds with HTML?", "Check status, content type and redirect history before calling response.json(). An authentication gateway may return an HTML page."]],
    tools: ["curl-to-python", "url-encoder", "json-validator"],
    related: ["inspect-debug-webhooks", "validate-json-online"],
  },
  {
    slug: "format-sql-queries",
    reference: { label: "PostgreSQL · SELECT", href: "https://www.postgresql.org/docs/current/sql-select.html" },
    toolExample: { slug: "sql-formatter", label: "Format a sample query", task: "to see how line breaks make the main clauses easier to scan." },
    title: "How to Format SQL Queries",
    description: "Lay out SQL clauses for review, preserve quoted values, and check whether a formatting change altered the query’s meaning.",
    intro: "Readable SQL makes filters, join conditions and aggregation easier to review. Start by separating the top-level clauses and then indent logical groups. Keep the query’s dialect and semantics intact, especially when a reformatted query is part of a production change.",
    sections: [
      { title: "Start with a query that has one purpose", paragraphs: [
        "This query counts open orders by customer. Put SELECT, FROM, WHERE, GROUP BY and ORDER BY on their own lines. When adding columns, keep the formatting consistent so a diff shows the exact field added. Uppercase keywords if that matches your team’s convention.",
        "A formatting tool handles basic layout. You can then make an editorial pass for clarity. For instance, a descriptive alias such as open_orders helps a reviewer connect the SELECT expression to the final sort. Make alias changes separately if another part of the application consumes the original column name.",
      ], code: { language: "SQL input", source: "select customer_id, COUNT(*) as open_orders from orders where status = 'open' group by customer_id order by open_orders desc;", result: "SELECT customer_id, COUNT(*) AS open_orders\nFROM orders\nWHERE status = 'open'\nGROUP BY customer_id\nORDER BY open_orders DESC;" } },
      { title: "Keep logic visible around joins", paragraphs: [
        "Indent join predicates under the JOIN so the reader can see how tables connect. Retain parentheses around combinations of AND and OR. For an outer join, moving a condition from ON to WHERE can change which rows are returned. Leave clauses in their original locations during a formatting pass.",
        "Also keep quoted strings and identifiers intact. Whitespace inside a quoted string can be user data, and case inside quoted identifiers can matter for the database. Dollar-quoted procedures, optimizer hints and dialect-specific parameters deserve a formatter that explicitly supports them.",
      ] },
      { title: "Verify the result in context", paragraphs: [
        "Compare the original and formatted query on a small fixture database when semantics matter. Keep parameters and their types the same for both runs. Check row counts and a few representative rows, including rows with nulls and missing join partners.",
        "Formatting does not replace an execution plan. If the real problem is runtime, examine the plan, filters, indexes and row estimates in your database’s tooling. Use formatting to make the plan discussion easier to follow.",
      ] },
    ],
    faq: [["Should I format generated SQL from a log?", "Yes, after removing log prefixes and redacting values that are sensitive. Keep bound parameters separate from the query text."], ["Does the tool run a query?", "The formatter transforms the source text in your browser. It does not connect to a database."]],
    tools: ["sql-formatter", "regex-tester"],
    related: ["validate-json-online", "regex-beginner-guide"],
  },
  {
    slug: "inspect-debug-webhooks",
    reference: { label: "GitHub Docs · Troubleshooting webhooks", href: "https://docs.github.com/en/webhooks/testing-and-troubleshooting-webhooks/troubleshooting-webhooks" },
    title: "How to Inspect and Debug Webhooks",
    description: "Capture a synthetic webhook delivery, compare payloads and headers, and trace retries, status codes and inbox expiry.",
    intro: "Debug a webhook a layer at a time. Confirm that a request reached the callback, check its method and media type, and inspect the body before debugging the receiver’s business logic. Start with a synthetic event to avoid sharing production data with a temporary inbox.",
    sections: [
      { title: "Send a known event to a temporary inbox", paragraphs: [
        "Create an inbox in Webhook Inspector and run its built-in sample first. The captured method, time, content type and body show what a successful delivery looks like. For a second test, substitute the temporary callback for the example URL below in a local HTTP client. Keep the callback private.",
        "Refresh the inspector after sending the event. Check that the Content-Type is application/json and the body has the expected fields. A unique synthetic event ID makes repeated deliveries easy to identify without exposing an account or customer identifier.",
      ], code: { language: "cURL", source: `curl 'https://example.com/temporary-callback' \\
  -H 'Content-Type: application/json' \\
  --data '{"id":"demo-001","type":"invoice.test","amount":100}'` } },
      { title: "Diagnose a missing event", paragraphs: [
        "Read the sender’s delivery log for the destination URL, timestamp and status. A 404 from the temporary endpoint can mean that the inbox expired, was deleted or is unavailable on the server instance that received the request. Check the full path and recreate the inbox if needed. The in-memory store is scoped to one running process.",
        "A 429 can indicate inbox capacity or a request limit. Pause concurrent deliveries. Create a new inbox if the current one has exhausted its 240 attempts. A 413 indicates that the body exceeded the service limit. Reduce the example to the fields relevant to the issue. A timeout or temporary connection failure can lead the sender to retry. Compare event IDs and timestamps to distinguish a retry from a distinct event.",
      ] },
      { title: "Keep debugging and production verification separate", paragraphs: [
        "The inspector retains up to 20 requests for a 30-minute inbox and records only selected headers. Delete the inbox when finished. A production receiver should use the provider’s signature verification workflow and validate the request before processing it. Verify signatures in your own test endpoint when you need the provider’s signature header and original request bytes.",
        "Make production processing idempotent where a duplicate event could lead to a duplicate operation. Test the same synthetic event twice and verify that the expected state change occurs once. A successful HTTP response confirms acknowledgment, while your application’s own tests confirm what was processed.",
      ] },
    ],
    faq: [["Can someone else send to my inbox?", "Anyone who has the callback URL can send to it. The separate read token gates reading and deletion."], ["Will the inspector retain an audit history?", "No. It is a short-lived test inbox. Use your own appropriately configured logging or test environment for longer retention."]],
    tools: ["webhook-inspector", "json-validator", "curl-to-python"],
    related: ["curl-to-python", "validate-json-online", "uuid-in-python"],
  },
];
