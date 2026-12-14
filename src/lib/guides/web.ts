import type { DeveloperGuide } from "./types";

export const webGuides: DeveloperGuide[] = [
  {
    slug: "decode-understand-jwt",
    reference: { label: "RFC 7519 · JSON Web Token", href: "https://datatracker.ietf.org/doc/html/rfc7519" },
    title: "How to Decode and Understand JWTs",
    description: "Inspect a JWT’s header and claims, convert its expiration timestamp to UTC, and distinguish decoding from verification.",
    intro: "A compact signed JWT carries an encoded header, encoded claims and a signature. You can read the first two parts to troubleshoot an integration. A readable payload or future expiration time gives no assurance that the token is genuine.",
    sections: [
      { title: "Read the header and payload", paragraphs: [
        "The built-in unsigned token has sub and exp. The separate example below adds iss and aud to illustrate what a service might expect. The header identifies the declared algorithm and may contain a key identifier. The payload contains claims such as sub for the subject, iss for the issuer, and aud for the audience. Claims are values supplied by the issuer. Inspect them alongside the service’s expectations.",
        "JWT header and payload segments use Base64URL. Dots separate segments and padding is typically omitted. A five-part token is commonly an encrypted compact token. A simple decoder cannot recover its claims without decryption.",
      ], code: { language: "Example decoded claims", source: '{"sub":"demo-user","iss":"https://example.com","aud":"inventory-api","exp":1900000000}' } },
      { title: "Interpret expiration and clock differences", paragraphs: [
        "JWT NumericDate values are measured in seconds since the Unix epoch. JavaScript Date takes milliseconds, so multiply by 1,000 before converting. At or after exp the token is expired under the JWT expiration rule. A consuming service may apply a small clock tolerance according to its policy.",
        "Inspect nbf when a newly issued token fails because it cannot yet be accepted. The iat claim records issuance time. A missing exp leaves nothing for the decoder to display for that claim, but the consumer can require an expiration under its own contract.",
      ], code: { language: "JavaScript", source: 'const exp = 1900000000;\nconsole.log(new Date(exp * 1000).toISOString());', result: '2030-03-17T17:46:40.000Z' } },
      { title: "Verify where the token is consumed", paragraphs: [
        "Use a maintained verification library in the receiving service. Configure the algorithms, trusted keys, issuer and audience that your service accepts. Treat a token’s declared algorithm and claims as untrusted during inspection.",
        "Use test values for debugging. A signed JWT payload is typically readable by anyone who has the token. Keep live bearer tokens out of tickets, screenshots and documentation.",
      ] },
    ],
    faq: [["Does ToolsRivet verify signatures?", "The decoder reports signatureVerified as false. It displays the contents and UTC dates so you can inspect them."], ["Why does my expiration date look wrong?", "Check that the issuer supplied seconds, the claim is numeric, and you are comparing dates in the same timezone."]],
    tools: ["jwt-decoder", "base64", "json-formatter"],
    related: ["base64-encoding-decoding", "what-is-json"],
  },
  {
    slug: "base64-encoding-decoding",
    reference: { label: "RFC 4648 · Base encodings", href: "https://www.rfc-editor.org/rfc/rfc4648" },
    title: "What Is Base64 Encoding and Decoding?",
    description: "See how Base64 represents bytes as text, round-trip UTF-8, and choose between standard Base64 and Base64URL.",
    intro: "Base64 represents bytes with a text alphabet so they can travel through text-oriented formats. Encode bytes first, then decode them back to those same bytes. When the original data is text, both sides must agree on its character encoding.",
    sections: [
      { title: "Round-trip a UTF-8 string", paragraphs: [
        "In the example, café becomes five UTF-8 bytes because the accented letter occupies two. Python encodes the text to bytes, applies Base64, and converts the ASCII output to a string. Reverse those operations to recover the original text.",
        "Base64 takes groups of three input bytes and emits four characters. Padding can mark an incomplete final group in formats that require it. This expansion is useful for transport, but it adds size. Keep large binary payloads in file or binary workflows when the receiving protocol supports them.",
      ], code: { language: "Python", source: 'import base64\n\nencoded = base64.b64encode("café".encode("utf-8")).decode("ascii")\nprint(encoded)\nprint(base64.b64decode(encoded, validate=True).decode("utf-8"))', result: "Y2Fmw6k=\ncafé" } },
      { title: "Choose the right alphabet", paragraphs: [
        "Standard Base64 uses plus and slash. Base64URL replaces them with hyphen and underscore. Follow the receiving specification for padding. JWT segments use the URL-safe alphabet without padding, while MIME transfers commonly use standard Base64 and may wrap long lines.",
        "When extracting encoded data from a data URL, distinguish the media type and Base64 marker from the encoded bytes following the comma. A text decoder can display UTF-8 payloads. Decode /w== to see a valid Base64 byte that fails UTF-8 decoding. For a text example, encode ??? to get Pz8/ in standard mode and Pz8_ in URL-safe mode.",
      ] },
      { title: "Investigate a decode mismatch", paragraphs: [
        "Test a short known string first. Check the alphabet, padding and whether the copied value includes literal quotes. If the decoded text shows unexpected characters, confirm the original encoding. If a signature or checksum differs, compare bytes, including trailing newlines.",
        "Base64 is reversible without a key. Treat encoded secrets with the same care as their decoded forms. It is also different from percent encoding, which escapes URL components.",
      ] },
    ],
    faq: [["Is Base64 encryption?", "No. The text representation can be decoded by anyone who has it."], ["Can I decode a binary image here?", "The browser tool displays UTF-8 text. Use an image or file decoder when the underlying bytes are binary."]],
    tools: ["base64", "url-encoder", "jwt-decoder"],
    related: ["decode-understand-jwt", "what-is-json"],
  },
  {
    slug: "regex-beginner-guide",
    reference: { label: "MDN · Regular expressions", href: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions" },
    title: "Regular Expressions: A Practical Beginner’s Guide",
    description: "Build a JavaScript regular expression from a small fixture, use named groups and flags, and debug false matches.",
    intro: "A regular expression describes a text pattern. Start with a sample whose matches you can identify by hand. Add one constraint at a time and keep examples that should fail alongside examples that should match.",
    sections: [
      { title: "Extract numeric IDs from a log fixture", paragraphs: [
        "Start with the literal Order # prefix. Add a digit pattern and a plus quantifier for one or more digits. Wrap it in a named group so the caller can read the ID directly. The global flag allows matchAll to iterate across both matching lines.",
        "In the Regex Tester’s pattern field, enter the pattern without JavaScript’s surrounding slashes and put g in the Flags field. Include Order #oops as a negative case. Try Order #402x. The pattern captures 402 before the x. Use ^Order #(?<id>\\d+)$ with gm to reject that line and keep the two complete matches.",
      ], code: { language: "JavaScript", source: 'const text = "Order #402\\nOrder #oops\\nOrder #1138";\nconst ids = [...text.matchAll(/Order #(?<id>\\d+)/g)]\n  .map((match) => match.groups.id);\nconsole.log(ids.join(", "));', result: "402, 1138" } },
      { title: "Understand anchors, flags and escaping", paragraphs: [
        "By default, caret and dollar apply to the input boundaries. With m they also match line boundaries. The s flag changes whether a dot can match a newline. Use flags based on the problem instead of adding them all.",
        "The pattern string passed to new RegExp needs JavaScript string escaping. A backslash that belongs to the pattern must survive the string parser. Similarly, a literal dot in the data needs a regex escape, because an unescaped dot matches many characters.",
      ] },
      { title: "Keep failures and runtime costs easy to diagnose", paragraphs: [
        "When a pattern matches too much, add examples with trailing junk, repeated delimiters or missing fields. If it matches too little, remove constraints until you locate the failing assumption. Check offsets in UTF-16 units when working with emoji and JavaScript string slicing.",
        "Broad, nested quantifiers can make failing matches expensive. Use precise character classes and avoid overlapping repeated alternatives when possible. The browser tester limits execution time and results. Repeat your final test in the language and engine you will deploy.",
      ] },
    ],
    faq: [["Will the same expression work in Python?", "Some patterns do, but named groups, flags and Unicode behavior can differ by engine."], ["Should I parse JSON with regex?", "Use a JSON parser for structured data. Regex is useful for extracting fields from simple text formats or doing a preliminary check."]],
    tools: ["regex-tester", "json-validator"],
    related: ["format-sql-queries", "validate-json-online"],
  },
  {
    slug: "css-minification",
    reference: { label: "W3C · CSS Syntax", href: "https://www.w3.org/TR/css-syntax-3/" },
    title: "CSS Minification Explained",
    description: "Minify CSS safely, preserve meaningful spacing and marked notices, and verify the deployed result alongside HTTP compression.",
    intro: "CSS minification makes a stylesheet smaller by removing text the parser does not need. Keep your editable source readable, generate the compact artifact in a repeatable step, and compare the rendered result before deployment.",
    sections: [
      { title: "Minify a small rule and inspect the result", paragraphs: [
        "Whitespace around a declaration colon or inside the margins of a rule is often removable. The space in a descendant selector is significant, as is the space inside the quoted value below. A parser-based minifier can treat those cases differently instead of stripping every space.",
        "The tool keeps standalone comments beginning with /*! or containing @license or @preserve, plus source map directives. For example, /* @license MIT */ survives while /* layout */ is removed. If you change the stylesheet after generating a source map, confirm the map matches the published asset. Otherwise DevTools can show misleading source locations.",
      ], code: { language: "CSS input", source: '.card .title::after {\n  content: "two words";\n  margin: calc(100% - 1rem);\n}', result: '.card .title::after{content:"two words";margin:calc(100% - 1rem)}' } },
      { title: "Keep minification separate from other optimizations", paragraphs: [
        "Whitespace minification reduces the stylesheet text. Gzip or Brotli reduces transfer size, and the browser decompresses the response before interpreting CSS. Measure both the uncompressed resource size and the transferred size in the Network panel.",
        "Removing unused selectors is a different operation. A selector absent from one page can appear in a responsive layout, dialog or dynamically loaded component. Determine usage across the application before deleting rules. Keep aggressive transformations in a build step that can be tested.",
      ] },
      { title: "Check the states that are easy to miss", paragraphs: [
        "Compare a page before and after minification at several viewport widths. Exercise interactive states and inspect generated content, custom properties and media queries. Check the stylesheet loads with the correct content type and without parse errors.",
        "If a rule breaks, reduce it to one selector and the smallest affected declaration. Copy the exact shorthand, math expression or custom property value. Compare how the browser parses it in both versions before changing unrelated CSS.",
      ] },
    ],
    faq: [["Does minifying CSS replace compression?", "No. The two operate at different layers and can both be used."], ["Should I edit the minified file directly?", "Keep authoring in the original source so fixes remain reviewable and the artifact can be regenerated."]],
    tools: ["css-minifier", "html-formatter"],
    related: ["html-formatting", "format-sql-queries"],
  },
  {
    slug: "html-formatting",
    reference: { label: "Prettier · Formatting options", href: "https://prettier.io/docs/options" },
    toolExample: { slug: "html-formatter", label: "Indent the HTML fragment", task: "and check the nesting before copying it into your editor." },
    title: "HTML Formatting Best Practices",
    description: "Format HTML for review, preserve inline and preformatted whitespace, and test actual browser behavior after changes.",
    intro: "Readable markup exposes structure during review. A consistent indentation convention can make it easier to find a missing wrapper or a misnested element, but HTML whitespace can affect rendering. Compare the formatted source and the resulting page where that matters.",
    sections: [
      { title: "Indent by document structure", paragraphs: [
        "Use consistent indentation for nested elements. In this example the heading labels the section, and the list groups two links. Keeping siblings aligned makes the hierarchy easy to scan in a diff. Choose a formatter configuration for the project so different editors produce the same result.",
        "Formatting makes semantic structure easier to inspect. Accessible names, heading order and keyboard behavior require their own checks. Review the DOM and accessibility tree after rendering when template components generate the final markup.",
      ], code: { language: "HTML", source: '<section aria-labelledby="downloads">\n  <h2 id="downloads">Downloads</h2>\n  <ul>\n    <li><a href="/report.csv">CSV report</a></li>\n    <li><a href="/report.json">JSON report</a></li>\n  </ul>\n</section>' } },
      { title: "Preserve significant whitespace", paragraphs: [
        "A space between inline elements can determine whether words run together. Line breaks and indentation in a pre element are often displayed as content. CSS white-space rules can also make text spacing significant. Use a minimal fixture to compare the rendered results when reformatting those cases.",
        "A standalone HTML formatter can handle fragments and documents. Templates containing JSX expressions, custom delimiters or control statements need a formatter that understands their grammar. Keep template-specific formatting in the project’s own build or editor tooling.",
      ], code: { language: "HTML fragment · compare the space after passed and the indentation before indented line", source: '<p>Build <strong>passed</strong> today.</p>\n<pre>first line\n  indented line</pre>' } },
      { title: "Verify after formatting", paragraphs: [
        "Compare the original and formatted version in a browser. Check small screens, tab order and any layout depending on inline spacing. A browser may repair invalid markup as it parses, so inspect the DOM when the visible result differs from the source.",
        "Use an HTML validator for nesting and document errors, and an accessibility checker for issues such as missing labels. When an application displays untrusted markup, sanitize it as part of that application’s rendering path. Formatting only prepares source text for reading.",
      ] },
    ],
    faq: [["Will the formatter execute my HTML?", "The browser tool shows source text and does not render the pasted document as a page."], ["Does it format scripts and styles inside HTML?", "Embedded language formatting is disabled. Use language-specific tooling for those blocks."]],
    tools: ["html-formatter", "css-minifier"],
    related: ["css-minification", "what-is-json"],
  },
];
