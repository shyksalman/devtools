type ToolGuide = {
  explanation?: { title: string; text: string };
  usageLink?: { before: string; label: string; href: string; after: string };
  limitationsLink?: { label: string; href: string };
  extraGuide?: string;
  omitGuide?: string;
  example: string;
  pitfalls: string;
  faq: [question: string, answer: string][];
};

export const toolGuides: Record<string, ToolGuide> = {
  "json-formatter": {
    example: 'Paste {"team":"platform","checks":[{"name":"build","passed":true},{"name":"lint","passed":false}]} and choose Format. The two check objects appear on separate indented lines, so you can scan the names and compare their passed values without counting braces. Choose Minify to put the payload back on one line for a fixture that expects compact JSON. If someone adds a comma after the final check object, try Correct JSON, then inspect the result before replacing the fixture. Keep the original nearby when debugging a parser error in a shared file so you can confirm the exact edit.',
    pitfalls: 'JSON requires double quotes around property names and strings. Single-quoted strings, comments and unquoted keys are common when copying a JavaScript object literal. Correct JSON handles trailing commas and leaves other syntax errors for you to fix. A comma inside a quoted message is part of the value and should stay there. Duplicate keys deserve special attention because parsing can keep only the last value. Keep unusually large identifiers in strings when exact digits are important. For a regression test, format a fixture containing a string such as a,b and compare the parsed values before and after formatting. That check catches accidental changes to values while allowing line breaks and indentation to change.',
    faq: [
      ['Can I format an array or a single value?', 'Yes. Arrays and standalone JSON values such as true or null are valid. A file containing several independent JSON values on separate lines needs to be split into individual inputs first.'],
      ['When should I use the JSON Validator?', 'Use it when you want to check whether the original text parses. Keep the formatter for changing whitespace or correcting trailing commas. When an API rejects valid JSON, compare the field names and types with the endpoint’s schema before changing the indentation.'],
      ['How do I fix a trailing comma in JSON?', 'A trailing comma after the last item in an object or array makes the JSON invalid. Choose Correct JSON to remove it, then check the output before replacing your file.'],
      ['Does Correct JSON fix single quotes or comments?', 'No. It handles trailing commas only. JSON requires double quotes around keys and strings and doesn’t allow comments, so those errors need to be fixed by hand.'],
      ['What is the difference between formatting and minifying JSON?', 'Formatting adds indentation and line breaks so it’s easy to read. Minifying removes them to make the text compact. The data is the same either way.'],
      ['Is my JSON uploaded anywhere?', 'No. The text is processed in your browser and stays on your device.'],
    ],
  },
  "json-validator": {
    example: 'Paste {"status":"ok","items":[1,2,3]} and run Validate JSON. The result identifies the top-level value as an object. Change the end of the array to [1,2,3,] and run it again to see a parsing error. Remove the trailing comma and validate once more. When debugging an HTTP request, validate the exact body you sent so that any characters introduced by serialization or template rendering appear in the input. If an error points near a closing bracket, also inspect the token immediately before it for missing quotes or an extra comma.',
    pitfalls: 'A browser may accept a JavaScript object literal with single quotes, comments or bare property names. JSON follows a stricter grammar. Each input must contain one complete value, so two valid objects pasted consecutively will still fail. When copying from an HTTP log, remove status lines and header fields first. Some logs wrap the payload in a quoted string and escape the quotes. A result of string can reveal that an object was serialized twice. For a batch of failing fixtures, validate one at a time and keep the first error with the file name. Once that error is fixed, rerun validation because the parser may only report the earliest syntax problem.',
    faq: [
      ['Can an API reject a payload that passes?', 'Yes. The validator checks JSON syntax. The receiving API may still require specific properties, reject extra fields or expect a different type for a value such as items. Check its schema or error response for those details.'],
      ['Is null valid JSON?', 'Yes. JSON allows null, booleans, numbers and strings at the top level as well as objects and arrays. An API can still restrict the top-level type to an object or array.'],
      ['Why do I get "Unexpected token" when I validate JSON?', 'The parser found a character the JSON grammar doesn’t allow at that point. Common causes are a trailing comma, single quotes, unquoted property names, a comment, or two values pasted together. Look at the token just before where the error points, because the mistake is often one character earlier.'],
      ['What does "Root type: string" mean?', 'The whole input is a single JSON string, not an object or array. This often means the data was serialized twice, so the quotes and backslashes you see are part of the string. If the string contains an encoded JSON object, parse its contents once more to get the object.'],
      ['Is a JSON validator the same as a JSON Schema validator?', 'No. This tool checks syntax. A schema validator checks structure, required fields and value types against a schema you provide.'],
      ['Is my JSON uploaded anywhere?', 'No. The text is processed in your browser and stays on your device.'],
    ],
  },
  "json-comparer": {
    example: 'Use {"items":[{"name":"draft"}],"enabled":false} as the original and {"items":[{"name":"published"}],"enabled":true,"version":2} as the updated document. Compare them and select the changed filter. The result includes /items/0/name and /enabled, with before and after values. Switch to added to see /version. This workflow is useful when reviewing a saved configuration after a migration. If you need to see only values removed from the original, select the removed filter. Keep the older document on the left so the labels match the direction of the change.',
    pitfalls: 'Object property order and formatting whitespace do not count as changes. Array elements are compared at their indexes. Inserting an item at the beginning of a list can make later elements appear changed even if their identifiers still match. A string such as "2" differs from the number 2, even when the same characters appear in both displays. When reviewing an array of records with stable IDs, consider sorting both sets consistently before comparing if position is irrelevant to your application. For a type migration, compare a small document with just one nested field before reviewing a production-sized fixture. Confirm how a field moving from missing to null appears, since downstream clients can interpret those cases differently.',
    faq: [
      ['What does /items/0/name mean?', 'It is a JSON Pointer. Open items, select its first element, then read name. In a pointer segment, ~1 encodes a slash inside the key and ~0 encodes a literal tilde.'],
      ['How are whole objects counted?', 'An object added or removed as a whole counts once at its own path. For example, a new settings object containing five properties is one addition at /settings. Inspect the displayed value to review the object.'],
      ['Does key order matter when comparing JSON?', 'No. Object keys in any order are treated as the same. Array order does matter, because array items are compared by position.'],
      ['Why does inserting one array item show many changes?', 'Items are matched by index, so an insert at the start shifts everything after it. Sort both arrays by a stable key (such as id) first, then compare.'],
      ['What is the difference between a JSON diff and a text diff?', 'A text diff compares lines of text. A JSON diff compares parsed values, so whitespace and key order don’t create false changes.'],
      ['Is my JSON uploaded anywhere?', 'No. Both documents are processed in your browser and stay on your device.'],
    ],
  },
  "jwt-decoder": {
    explanation: {
      title: "Can you decrypt a JWT?",
      text: "A three-part signed JWT has a Base64URL-encoded header and payload. Anyone holding the token can read them without a key, so keep secrets out of claims. The service that accepts the token verifies its signature using the appropriate trusted key. Five-part compact encrypted JWTs need the matching decryption key. This tool doesn’t decrypt them.",
    },
    usageLink: { before: "The header and payload are Base64URL text. To see how that encoding works, use the ", label: "Base64 tool", href: "/tools/base64", after: "." },
    example: 'Load the built-in demo and select Decode JWT. Look for sub with the value demo-user and exp with the value 1900000000. The decoder displays a readable UTC timestamp alongside the numeric claim. To check the expiration time, compare that UTC timestamp with the current time in UTC. At or after that time, the token is expired under the usual JWT expiration rule. The example uses alg none and ends with a dot for the empty signature segment. Use the demo when documenting the workflow or sharing a screenshot.',
    pitfalls: 'JWT numeric dates use seconds since the Unix epoch. Treating the claim as milliseconds moves the displayed date by decades. A token with no exp claim has no expiration time to read from that claim, though the consuming service may still require one. The header and payload are visible to anyone holding an ordinary signed compact token. Avoid sharing live tokens in bug reports. Examine iat for issuance and nbf for the earliest allowed use. If a service reports an expired token even though exp looks current, compare its clock and accepted time tolerance with the issuer’s settings. Also check nbf independently. A token can be issued already and still be too early to use.',
    faq: [
      ['Does decoding verify the token?', 'Decoding shows what the token contains. A service must separately validate the signature and apply its own issuer, audience, time and algorithm rules before granting access. An expiration value in the future gives no assurance that the token was issued by a trusted party.'],
      ['Why do some tokens have five segments?', 'Five segments usually indicate compact encrypted JWT data. This decoder handles three-part compact tokens. Use the issuing service’s authorized decryption workflow for encrypted tokens.'],
      ['How do I decrypt a JWT token?', 'If you have a standard three-part signed JWT, paste it and choose Decode JWT to read the header and claims. A five-part compact encrypted JWT needs decryption. Use the issuing service’s own process for encrypted tokens.'],
      ['How do I check when a JWT expires?', 'Decode the token and find exp under claimDatesUtc. The original number is under payload.exp. Compare the UTC timestamp with the current time in UTC. At or after that time the token is expired under the usual rule. Also check nbf, because a token can be issued and still be too early to use.'],
      ['Why does my exp date look decades off?', 'JWT numeric dates use seconds since the Unix epoch. Reading a seconds value as milliseconds can shift the displayed date by decades. The decoder expects seconds.'],
      ['Is it safe to paste a JWT here?', 'The token is decoded in your browser and isn’t uploaded. A live token can still grant access, so use test tokens where you can and don’t share live ones in bug reports.'],
    ],
  },
  base64: {
    explanation: {
      title: "Base64 vs. Base64URL: which should I use?",
      text: "Standard Base64 uses plus and slash. Base64URL uses hyphen and underscore instead, so it is safe to place in URLs. Choose the alphabet specified by the API or format you are working with.",
    },
    usageLink: { before: "A JWT’s header and payload are Base64URL text. To read one, use the ", label: "JWT Decoder", href: "/tools/jwt-decoder", after: "." },
    example: 'Enter café in Encode mode and choose the standard alphabet. The output is Y2Fmw6k=. Switch to Decode, paste that output and run the converter again to recover café. The accent is represented by multiple UTF-8 bytes before Base64 encoding, which is why using an ASCII-only workflow can give a different result. Try the same round trip in Base64URL mode when preparing a test value for a URL-safe interface. For a readable multiline sample, compare the displayed text with the original and check whether the source document included a final newline.',
    pitfalls: 'Base64URL uses hyphen and underscore in place of plus and slash. Choose the alphabet specified by your API. Standard Base64 copied from a MIME message may be wrapped across several lines, and the decoder accepts whitespace in that input. Surrounding quotes or a data URL prefix have a different purpose and should be removed before pasting. Preserve the source text’s spaces and line endings when byte-for-byte equality matters. When troubleshooting a mismatch with another encoder, compare a tiny sample first. Check its UTF-8 bytes against the expected input and look for an invisible trailing newline. Choose alphabet and padding according to the receiving interface.',
    faq: [
      ['Can I use Base64 to protect a secret?', 'Base64 is a reversible representation. Anyone with the string can decode it with the right alphabet. Use your application’s normal secret storage and encryption mechanisms for confidential values.'],
      ['Can I decode an image with this tool?', 'The decoder expects the resulting bytes to be UTF-8 text. Use a file-oriented decoder for image, archive or other binary data. If a source claims to contain text and decoding fails, check which character encoding the sender used.'],
      ['What is the difference between Base64 and Base64URL?', 'They use different characters for the last two symbols: plus and slash in standard Base64, hyphen and underscore in Base64URL. Use the one your API specifies.'],
      ['Does it handle accented characters?', 'Yes. Text is encoded as UTF-8 first, so café encodes to Y2Fmw6k= in standard Base64.'],
      ['Can it decode Base64 wrapped across several lines?', 'Yes. The decoder accepts spaces, tabs and line breaks, which covers the wrapped Base64 found in email messages.'],
      ['Is my text uploaded anywhere?', 'No. It is processed in your browser and stays on your device.'],
    ],
  },
  "url-encoder": {
    example: 'Enter café & tea + ice in URL component mode and encode it. The ampersand becomes %26 and the literal plus becomes %2B, so both stay inside a single query value. Add the result after ?q= in a URL. Keep the parameter name and equals sign outside the input. In Form field mode, a space becomes a plus sign, while a literal plus still becomes %2B. Decode the result using the matching mode and compare it with the original before using it in a test case.',
    pitfalls: 'Encoding a whole URL also escapes delimiters such as the colon and slashes. Use component mode for the individual value you are inserting. A full URL is a suitable input when it is itself the value of a parameter, such as a redirect destination. Re-encoding %26 produces %2526, so check whether your URL builder already encodes values. A bare percent sign or an incomplete escape can trigger a decoding error. When debugging a callback parameter, decode one layer before inspecting the nested URL. Decode its query values independently as needed. Repeatedly decoding the entire string can turn encoded delimiters into characters with a different meaning.',
    faq: [
      ['Why does a plus sometimes decode to a space?', 'Form encoding treats plus as a space. Component decoding preserves a literal plus. Choose the mode based on the format the sender used so values such as C++ survive the conversion.'],
      ['Should I encode before calling URLSearchParams?', 'Pass the original string into URLSearchParams when using its setter methods. They take care of the query serialization. Manually encode a value when composing an individual component yourself, or when inspecting how an existing URL represents a value.'],
    ],
  },
  "uuid-generator": {
    example: 'Enter 3 and generate a list for three test records. Copy one value per record into the id field, then reuse the same IDs in any references between those records. A version 4 UUID has five groups arranged in lengths 8-4-4-4-12. Its third group starts with 4, and the fourth group starts with 8, 9, a or b. Save the generated values with the fixture if the same records must appear in every integration test run. Generating again gives you a fresh set for independent examples.',
    pitfalls: 'Use a whole-number count between 1 and 100. A block of copied UUIDs is newline-separated. For a JSON or CSV import, put each UUID into the appropriate string or column. Keep the hyphens unless the destination specifically expects a different representation. The browser needs a secure context such as HTTPS or localhost to access its secure random generator. Plain HTTP on a network host can fail even when the page otherwise loads. If you need a JSON fixture with related objects, generate parent IDs first and assign them to the matching foreign-key fields in the child records. Regenerating the parent list later requires updating those references as well.',
    faq: [
      ['Do UUIDs tell me when a record was created?', 'Version 4 UUIDs use random data. Sort by a separate timestamp when chronology matters. Persist explicit creation times if your test needs records ordered by age.'],
      ['Do I still need a database uniqueness constraint?', 'Yes, if your application requires unique IDs. Random UUID collisions are extremely unlikely, while a uniqueness constraint also catches mistakes such as repeated imports and accidentally reusing an existing ID.'],
    ],
  },
  "regex-tester": {
    explanation: {
      title: "What do the g, m and s flags do?",
      text: "Without g you get at most one match. With g, the tool reports up to 1,000 matches per run, subject to a separate output limit. The m flag changes where line anchors match, and the s flag lets a dot match line breaks.",
    },
    omitGuide: "format-sql-queries",
    example: 'Enter the pattern Order #(?<id>\\d+) and use the global flag g. Paste Order #402 and Order #1138 on separate lines as test text. Run the test to see both matches, their positions and the captured order numbers. Remove g to inspect the first match by itself. Add a line containing Order # followed by letters to make sure the pattern rejects that case. This gives you a small fixture you can keep with JavaScript code that extracts the same field from logs.',
    pitfalls: 'Enter the pattern without slash delimiters. A backslash typed directly into the pattern field needs different escaping when it is written inside a JavaScript string literal. The m flag changes where line anchors match. The s flag allows a dot to match line breaks. Some patterns match empty strings, and large or expensive patterns can reach the display limit or worker timeout. Test a small fixture before pasting a large log. When testing a validator, include both a positive example and a near miss. If your pattern is intended to match the entire field, try extra text before and after it to confirm where your anchors apply.',
    faq: [
      ['Why can a position differ from my visible character count?', 'JavaScript reports UTF-16 code unit offsets. Some emoji and other characters occupy two code units. Use the same indexing convention as JavaScript string slicing when mapping a result back to the original text.'],
      ['Will a JavaScript match behave the same in Python?', 'Regex engines differ in syntax, flags and Unicode behavior. Use this tool to check JavaScript behavior and test the final pattern in the runtime that will execute it.'],
      ['How do I test a named capture group?', 'Write the group as (?<name>...) in the pattern. The tester lists captured values by name under namedGroups in each matching result.'],
      ['Why shouldn’t I type slashes around the pattern?', 'The pattern field takes the expression without delimiters. Enter Order #(\\d+) without wrapping it in slashes.'],
      ['Is there a limit on matches?', 'Each run reports up to 1,000 matches. Large results can hit a separate output limit first. Patterns that take too long are stopped.'],
      ['Is my text uploaded anywhere?', 'No. It is processed in your browser and stays on your device.'],
    ],
  },
  "cron-generator": {
    explanation: {
      title: "The five cron fields",
      text: "A standard cron expression has five fields, in this order: minute, hour, day of month, month and day of week. For example, 0 9 * * MON-FRI means minute 0 of hour 9 on every weekday. A star matches every value in that field.",
    },
    example: 'Preview 0 9 * * MON-FRI with UTC selected. The five fields describe minute zero, hour nine, any day of the month, any month and weekdays Monday through Friday. The tool shows the next five runs. Switch the timezone to America/New_York and compare what 9 a.m. means in that zone. For a job scheduled around daylight saving changes, check the upcoming dates and check the behavior of the scheduler you deploy to. Keep the expression and timezone together in runbooks so another operator can reproduce the intended schedule.',
    pitfalls: 'Some systems accept a sixth seconds field, aliases such as @daily or special characters defined by a different scheduler. Enter five fields here. Check how your production scheduler combines the day-of-month and day-of-week fields when both are restricted. Seasonal clock shifts can skip a local time or make it occur twice. Check the date and timezone together when comparing the preview with a production log. To compare two candidate schedules, preview each with the same timezone. Read the minutes and hours together. For example, a step in the minute field repeats inside each hour rather than creating an arbitrary interval from the previous run.',
    faq: [
      ['How do I preview every 15 minutes?', 'Use */15 * * * *. It matches minute 0, 15, 30 and 45 in each hour. Pick the timezone your scheduler uses to compare the output against its logs.'],
      ['Does this tool create or run a scheduled job?', 'It previews upcoming matches. Configure the expression, timezone, command and execution environment in your actual scheduler. Check that scheduler’s first recorded run after deploying the configuration.'],
      ['How do I run a cron job every weekday at 9 AM?', 'Use 0 9 * * MON-FRI, then pick the time zone your scheduler uses and preview the next runs to confirm the local time.'],
      ['What does */5 * * * * mean?', 'It matches every fifth minute of every hour: minutes 0, 5, 10 and so on up to 55.'],
      ['Does this support seconds, @daily or Quartz expressions?', 'The preview requires five fields. It rejects a seconds field, aliases such as @daily, and Quartz syntax that uses ? or #. Some extensions, such as L in a five-field expression, are accepted. Check the syntax your scheduler uses before deploying.'],
      ['How do time zones and daylight saving affect a schedule?', 'The same expression runs at different absolute times in different zones, and clock changes can skip a local time or repeat it. Preview with the zone your scheduler uses and check its behavior around the change.'],
    ],
  },
  "curl-to-python": {
    explanation: {
      title: "Conversion doesn’t send the request",
      text: "This tool translates the command into Python code and does not execute anything. A request is made only when you run the generated Python yourself, so review the URL, headers and any credentials first.",
    },
    usageLink: { before: "To check a JSON request body first, use the ", label: "JSON Formatter", href: "/tools/json-formatter", after: "." },
    example: 'Load the example request to example.com and convert it. Review the generated requests call. The URL, Accept header and JSON body should all be visible. When porting a browser request, start from a small request you can understand and remove sensitive headers and cookies before using an example in documentation. Inspect the generated timeout and any redirect option before running it in your own Python environment. Conversion is a text operation. Running the generated Python sends a real request to the address in the code.',
    pitfalls: 'The converter accepts literal arguments. Variables such as $TOKEN, substitutions that call other programs and arguments that load a local file depend on the shell or filesystem. Replace them with harmless test literals when building an example, then wire environment variables or file reads into your Python code explicitly. Multipart uploads and unsupported cURL options need a hand-written requests call. Make sure the generated request retains the content type your endpoint expects. For a request you plan to keep as a fixture, replace private hostnames and credentials with demonstration values before committing it. If the service expects raw bytes, compare the original request body with the body the Python client sends.',
    faq: [
      ['Can I use a command copied from a browser?', 'Use the browser option that exports cURL with POSIX-style quoting. Check for cookies, authorization headers and other sensitive values before sharing either the command or its Python output.'],
      ['What should I verify before running the generated snippet?', 'Check the target URL, method, headers, body, redirect behavior and timeout. Read the response and handle errors in your application before relying on the snippet in a recurring job.'],
      ['Does this send my request?', 'No. Conversion is a text operation. The request is sent only if you run the generated Python code.'],
      ['Which cURL options are supported?', 'One HTTP(S) URL, headers, literal request data, basic authentication, cookies and redirects. Shell variables, substitutions, local files, multipart forms and unsupported flags produce errors.'],
      ['Why does my command fail to convert?', 'The converter accepts literal arguments only. Replace variables such as $TOKEN and command substitutions with test values, and write multipart uploads or file reads by hand in your Python code.'],
      ['Is my cURL command uploaded anywhere?', 'No. It is processed in your browser and stays on your device.'],
      ['Why does the generated code set allow_redirects to False?', 'cURL does not follow redirects unless you pass -L or --location, so the generated code mirrors that. Add -L to your command if you want redirects followed.'],
    ],
  },
  "json-to-typescript": {
    explanation: {
      title: "Type alias or interface?",
      text: "The output is an exported type alias. For plain object shapes a type alias and an interface behave almost identically, so you can rewrite it as an interface if that is your codebase’s style. The type reflects only the sample you paste, so compare several real responses before relying on it.",
    },
    usageLink: { before: "If the sample won’t parse, check it with the ", label: "JSON Validator", href: "/tools/json-validator", after: " first." },
    extraGuide: "what-is-json",
    example: 'Convert {"id":1,"label":"demo","tags":["api","test"],"metadata":null}. The output describes id as a number, label as a string, tags as an array of strings and metadata as null. Copy the Root type into a TypeScript file and rename it to match your domain, such as ItemResponse. If production examples show metadata as an object as well, update that property to describe both possibilities. Compare several representative payloads before committing a type generated from just one response.',
    pitfalls: 'An empty array has no elements to infer from and becomes Array<unknown>. A missing property in the input is absent from the output, while a property explicitly set to null gets the null type. Mark keys optional when API documentation says they may be omitted. Review mixed arrays and decide whether the union describes real variation or an upstream data issue. Preserve property spelling if the TypeScript type represents the network format. If your API represents several variants with a shared discriminator, generate a draft for each variant separately. Then use the discriminator to describe the union explicitly so code can narrow the type when it reads that field.',
    faq: [
      ['Does a generated type validate incoming data at runtime?', 'TypeScript types help the compiler check your source. Data that arrives over the network still needs runtime validation when correctness depends on its shape. Use the API contract and a runtime parser where appropriate.'],
      ['Why are property names quoted?', 'Quoted property names also cover valid JSON keys such as user-id or display name, which cannot be written as ordinary TypeScript identifiers. The resulting type preserves those names so property access matches the source data.'],
      ['How are empty arrays and null handled?', 'An empty array has nothing to infer from and becomes Array<unknown>. A property set to null gets the null type, and a property missing from the sample is absent from the output.'],
      ['Does it mark properties as optional?', 'No. It describes only what appears in your sample. Mark keys optional by hand when your API documentation says they can be omitted.'],
      ['Can I get an interface instead of a type?', 'The tool generates a type alias. For object shapes, replace “export type Root = {” with “export interface Root {”.'],
      ['Is my JSON uploaded anywhere?', 'No. The text is processed in your browser and stays on your device.'],
    ],
  },
  "yaml-to-json": {
    example: 'Load the sample with service toolbox, replicas 2 and the two features listed on separate lines. Convert it and check that replicas is a JSON number while features becomes an array of strings. Edit replicas to "2" in the YAML and run it again to see how quoting makes it a string. This can help explain why a deployment config is rejected even when its indentation looks correct. Take the JSON output and validate it separately if you need to confirm the exact text you will send to another program.',
    pitfalls: 'YAML indentation determines whether a value is nested or belongs at the same level as its neighbors. Use consistent spaces. Quote values such as identifiers with leading zeros when you need their exact spelling. JSON object keys are strings, so YAML mappings with complex or non-string keys can be rejected. Repeated keys create ambiguity. Split a multi-document YAML file before converting if you need to examine each document independently. When a deployment expects a version or date as text, quote it at the source and inspect the generated JSON type. A general YAML conversion can tell you what was serialized, while the deployment schema determines whether that type is accepted.',
    faq: [
      ['What happens to anchors and aliases?', 'Supported aliases resolve into data when converted. JSON has no syntax for naming and reusing anchors. Inputs that exceed the alias expansion limit are rejected to keep the conversion bounded.'],
      ['Will comments appear in the output?', 'JSON has no comment syntax. Keep comments and formatting in the source YAML if you plan to maintain it. Treat the JSON as a serialized view of the document’s data.'],
    ],
  },
  "sql-formatter": {
    explanation: {
      title: "What does the SQL formatter change?",
      text: "It uppercases common keywords and puts top-level clauses on separate lines. It does not run your query or check it against a database. Formatting aims to change presentation. Keep a copy of complex queries and compare literals, parameter markers and clause order before and after.",
    },
    example: 'Paste the sample query that selects id and email from customers, filters on active and sorts by id. Run the formatter and look for SELECT, FROM, WHERE and ORDER BY on separate lines. Add another condition using a quoted string and verify the string still contains the same characters. Use the formatted result to review a query in a code change where the clause order was hard to scan. When the query came from an application log, remove log prefixes and capture any bound parameters separately before using the result in a database client.',
    pitfalls: 'SQL dialects differ in how they quote identifiers, represent parameters and delimit procedural statements. Review vendor-specific syntax manually, particularly if your input contains database functions or several nested statements. Formatting changes presentation and does not consult a table definition. A neatly formatted query can still reference an unknown column or have an unintended join. Keep a copy of complex input and review your diff before substituting the formatted version. A useful spot check for a report query is to compare literals, parameter markers and the ordering of clauses before and after formatting. If you need to compare actual results, use a small dataset in your normal development environment.',
    faq: [
      ['Does the formatter connect to my database?', 'No database connection is needed. The tool processes the text in your browser. To verify behavior, use the parser or query tooling for your own database dialect.'],
      ['Can formatting make a query faster?', 'Whitespace and keyword case help people read the query. Use your database’s execution plan to assess join strategies, indexes and other factors that affect runtime.'],
      ['Does it work with SQL Server (T-SQL), MySQL and PostgreSQL?', 'It formats common SQL syntax across dialects. In the tested SQL Server statement, it kept TOP and @id and split FROM and WHERE onto separate lines. In the tested MySQL statement, it preserved backtick identifiers and split FROM, WHERE and ORDER BY. It also preserves PostgreSQL dollar-quoted strings. The formatter has no dialect-specific parser, so review procedural blocks and other vendor-specific syntax.'],
      ['Does formatting change what a query returns?', 'It is meant to change only presentation. For complex queries, compare literals, parameter markers and clause order before and after, and test in your own environment.'],
      ['Is my SQL uploaded anywhere?', 'No. The text is processed in your browser and stays on your device.'],
    ],
  },
  "html-formatter": {
    explanation: {
      title: "Does formatting change how the page renders?",
      text: "Usually the rendering stays the same, but whitespace between inline elements and inside preformatted text can be visible. The formatter accounts for whitespace-sensitive markup using CSS display defaults. Compare the original and formatted rendering if your markup depends on spacing or custom CSS.",
    },
    limitationsLink: { label: "Use the CSS Minifier for a stylesheet", href: "/tools/css-minifier" },
    example: 'Load the sample main element containing an article, heading and paragraph. Format it and look for article nested inside main, with the heading and paragraph aligned at the same indentation level. Copy the result into a test fixture and compare the nesting with the DOM in your browser. If you are formatting a whole document, check that head and body still contain the intended elements. Keep the original nearby when reviewing markup where line breaks affect rendering.',
    pitfalls: 'Whitespace can be visible between inline elements or inside preformatted text. Compare both source and rendering if your markup relies on that spacing. Framework templates can contain delimiters or syntax that requires a template-aware formatter. Review these files with the formatter recommended by the framework before replacing them. A pasted fragment can contain valid markup for its eventual parent even when it looks incomplete as a standalone document. When reviewing a layout issue, start with the smallest fragment that reproduces it. Preserve the elements around the problem when testing, because a parent element or surrounding inline text can change how whitespace is displayed.',
    faq: [
      ['Will pasted scripts execute?', 'The tool shows HTML as text. Script tags in the input are part of that source, so use your normal security and review process before inserting output into a live page.'],
      ['Can this fix accessibility errors?', 'Formatting makes structure easier to review. Use accessibility checks to evaluate labels, landmark structure, heading order and keyboard behavior in the running page. A formatter cannot determine whether the text and interactions meet the needs of your audience.'],
      ['How do I format HTML online?', 'Paste a document or fragment, choose Format HTML, review the indentation, then copy or download the result.'],
      ['Can I format a fragment instead of a full document?', 'Yes. Paste an HTML fragment without adding a full document wrapper. A fragment may be valid in the parent element where you intend to place it.'],
      ['Does it format the JavaScript and CSS inside my page?', 'Internal formatting of embedded JavaScript and CSS is skipped. The formatter can still adjust surrounding indentation and line breaks.'],
      ['Is my HTML uploaded anywhere?', 'No. It is processed in your browser and stays on your device.'],
    ],
  },
  "css-minifier": {
    explanation: {
      title: "What does CSS minification remove?",
      text: "It removes layout whitespace and ordinary standalone comments. It keeps spaces that change meaning, text inside strings, license comments and source-map comments. It does not remove unused rules. Server-side compression such as gzip or Brotli is a separate step.",
    },
    example: 'Load the sample with a card rule and a media query. Minify it and compare the result with the original. You should see fewer spaces and line breaks while each declaration remains inside its original rule. To check an edge case, add content: "two words" to a pseudo-element rule and verify that it still contains the space inside the quotes. In a project, keep the readable stylesheet as your source and use the compact output as the artifact you publish or compare in a size test.',
    pitfalls: 'Spaces can carry meaning between selectors and within values. For example, .card .title selects a descendant, while .card.title requires both classes on the same element. Expressions such as calc(100% - 1rem) also have spacing rules. Inspect custom properties, strings and unfamiliar selectors after minifying. Stripping whitespace gives a different size reduction than separately enabling HTTP compression on the deployed site. Before publishing minified CSS, test a small page that exercises the selectors and properties you changed. Check responsive rules at both sides of a breakpoint and confirm that any source map still matches the published asset.',
    faq: [
      ['Does it remove unused selectors?', 'The tool compacts existing CSS and does not know which selectors your application uses. Check usage across routes, responsive breakpoints and interactive states before deleting style rules from a project.'],
      ['Which comments should I expect to keep?', 'License comments and source-map comments are preserved. If you publish a minified file with a source-map reference, verify that it points to the correct map for that generated file.'],
      ['What is the difference between minifying and compressing CSS?', 'Minifying rewrites the stylesheet with less whitespace. Compression such as gzip or Brotli is applied by your server when it sends the file. They work together.'],
      ['Will minifying change how my CSS behaves?', 'The tool is built to keep selector and value syntax intact, including meaningful spaces such as the one in .card .title. Test a small page that uses the rules you changed.'],
      ['Is my CSS uploaded anywhere?', 'No. It is processed in your browser and stays on your device.'],
    ],
  },
  "webhook-inspector": {
    example: 'Create an inbox and use the built-in sample event. Refresh the inbox and look at the method, receipt time, content type and body. Send the callback URL to a test integration and refresh again. Compare the integration’s synthetic payload with the sample to see whether your sender wrapped the data, omitted a field or used a different content type. Delete the inbox when you finish. When documenting a test, copy a synthetic body rather than a live URL so another person can reproduce the input safely.',
    pitfalls: 'The callback URL accepts incoming requests, and a separate token controls reading and deletion. Keep both private. Use synthetic data because the server stores request bodies temporarily. A sender using another server instance may fail to reach an inbox held in process memory. Check that the inbox is still open, that your sender has the full HTTPS callback URL and that the request body is within the 64 KiB limit. If deliveries are duplicated, compare receipt times and the sender’s retry log. A webhook provider can retry after a timeout. For a controlled test, put a synthetic event identifier in the request body to distinguish retries from separate events.',
    faq: [
      ['How long can I view captured requests?', 'An inbox lasts 30 minutes and holds the 20 most recent captures. Earlier events are evicted as new ones arrive. You can delete the inbox early, and a server restart can discard it sooner.'],
      ['Can I inspect a provider signature header here?', 'The inspector captures Content-Type, Content-Length and User-Agent when available. Verify provider signatures in your own test endpoint with the provider’s test credentials and a synthetic request.'],
    ],
  },
};
