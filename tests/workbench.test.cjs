const assert = require("node:assert/strict");
const fs = require("node:fs");
const test = require("node:test");
const ts = require("typescript");

// Load production TypeScript with the project's compiler on Node 20 and newer.
const originalTsHandler = require.extensions[".ts"];
require.extensions[".ts"] = (module, filename) => {
  const { outputText } = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, esModuleInterop: true },
    fileName: filename,
  });
  module._compile(outputText, filename);
};
const { formatJson } = require("../src/lib/workbench/json-text.ts");
const { detectJson } = require("../src/lib/workbench/detect.ts");
const { comparisonSamples, webhookSample } = require("../src/lib/workbench/samples.ts");
const { guides } = require("../src/lib/guides/index.ts");
const transforms = require("../src/lib/workbench/transforms.ts");
const converters = require("../src/lib/workbench/converters.ts");
const { toolContent } = require("../src/lib/workbench/content.ts");
const { toolRecipes } = require("../src/lib/workbench/recipes.ts");
const { tools } = require("../src/lib/tools.ts");
const { formatSql } = require("../src/lib/workbench/sql.ts");
const { curlToPython } = require("../src/lib/workbench/curl.ts");
const { handleWebhook } = require("../src/lib/workbench/webhook-server.ts");
const { compareJson, detailLimit } = require("../src/lib/workbench/json-compare.ts");
const { jsonHighlightRanges } = require("../src/lib/workbench/json-highlight.ts");
const { correctJsonCommas } = require("../src/lib/correct-json.ts");
if (originalTsHandler) require.extensions[".ts"] = originalTsHandler;
else delete require.extensions[".ts"];

test("documented tool examples match deterministic output", async () => {
  assert.deepEqual(Object.keys(toolRecipes).sort(), tools.map(({ slug }) => slug).sort());
  const examples = {
    "json-formatter": formatJson,
    "json-validator": transforms.validateJson,
    base64: (input) => transforms.base64(input, "Encode"),
    "url-encoder": (input) => transforms.urlEncode(input, "Encode", false),
    "curl-to-python": curlToPython,
    "json-to-typescript": transforms.jsonToTypeScript,
    "yaml-to-json": converters.yamlToJson,
    "sql-formatter": formatSql,
    "html-formatter": converters.formatHtml,
    "css-minifier": converters.minifyCss,
  };
  for (const [slug, run] of Object.entries(examples)) {
    const { input, output } = toolRecipes[slug];
    assert.equal((await run(input)).trimEnd(), output, slug);
  }
});

test("directory lists 16 working entries with unique landing-page content", () => {
  assert.equal(tools.length, 16);
  assert.equal(new Set(tools.map(({ slug }) => slug)).size, tools.length);
  assert.equal(new Set(Object.values(toolContent).map(({ title }) => title)).size, 15);
  for (const tool of tools) {
    assert.equal(tool.status, "available");
    if (tool.slug === "json-formatter") continue;
    const entry = toolContent[tool.slug];
    assert.ok(entry.usage && entry.limits && entry.related.length);
    assert.ok(entry.related.every((related) => tools.some(({ slug }) => slug === related)));
  }
});

test("JSON Formatter repair handles large pasted objects and preserves punctuation in strings", () => {
  const original = Object.fromEntries(Array.from({ length: 860 }, (_, index) => [index, 'x,} ",]']));
  const malformed = JSON.stringify(original, null, 2) + ",,";
  assert.throws(() => JSON.parse(malformed), SyntaxError);
  assert.deepEqual(JSON.parse(correctJsonCommas(malformed)), original);
  assert.throws(() => JSON.parse(correctJsonCommas('{"value":,}')), SyntaxError);
});

test("JSON Validator reports root types and rejects trailing commas and multiple roots", () => {
  assert.match(transforms.validateJson(toolContent["json-validator"].sample), /object/);
  for (const [sample, root] of [["[]", "array"], ["null", "null"], ["false", "boolean"], ['""', "string"], ["0", "number"]]) {
    assert.match(transforms.validateJson(sample), new RegExp(root + "$"));
  }
  for (const sample of ["", '{"items":[1,]}', "{} {}", '{"a":1 "b":2}', "{'a':1}"]) {
    assert.throws(() => transforms.validateJson(sample), SyntaxError);
  }
});

test("JWT Decoder inspects claims and dates while identifying signature status", () => {
  const output = JSON.parse(transforms.decodeJwt(toolContent["jwt-decoder"].sample));
  assert.equal(output.payload.sub, "demo-user");
  assert.equal(output.claimDatesUtc.exp, "2030-03-17T17:46:40.000Z");
  assert.equal(output.signatureVerified, false);
  assert.throws(() => transforms.decodeJwt("one.two"), /three-part/);
  assert.throws(() => transforms.decodeJwt("W10.e30."), /JSON objects/);
  const header = Buffer.from(JSON.stringify({ alg: "none" })).toString("base64url");
  const claims = { sub: "東京", exp: 60, iat: 0, nbf: 30 };
  const payload = Buffer.from(JSON.stringify(claims)).toString("base64url");
  const decoded = JSON.parse(transforms.decodeJwt(header + "." + payload + "."));
  assert.deepEqual(decoded.header, { alg: "none" });
  assert.deepEqual(decoded.payload, claims);
  assert.deepEqual(decoded.claimDatesUtc, {
    exp: "1970-01-01T00:01:00.000Z",
    iat: "1970-01-01T00:00:00.000Z",
    nbf: "1970-01-01T00:00:30.000Z",
  });
});

test("Base64 round-trips Unicode and distinguishes binary from UTF-8 input", () => {
  const input = "\ufeff" + toolContent.base64.sample + "🗒";
  for (const urlSafe of [false, true]) {
    const encoded = transforms.base64(input, "Encode", urlSafe);
    assert.equal(transforms.base64(encoded.slice(0, 4) + "\n" + encoded.slice(4), "Decode", urlSafe), input);
  }
  assert.equal(transforms.base64("", "Decode"), "");
  assert.throws(() => transforms.base64("!", "Decode"), /valid Base64/);
  assert.throws(() => transforms.base64("/w==", "Decode"), /UTF-8/);
});

test("URL encoding distinguishes percent escapes from form-field plus handling", () => {
  const sample = toolContent["url-encoder"].sample;
  for (const form of [false, true]) {
    assert.equal(transforms.urlEncode(transforms.urlEncode(sample, "Encode", form), "Decode", form), sample);
  }
  assert.equal(transforms.urlEncode("a+b%2Bc", "Decode", false), "a+b+c");
  assert.equal(transforms.urlEncode("a+b%2Bc", "Decode", true), "a b+c");
  assert.throws(() => transforms.urlEncode("%F", "Decode", false), /percent escape/);
});

test("UUID Generator produces unique v4 identifiers and validates batch size", () => {
  for (const count of [1, 10, 100]) {
    const values = transforms.generateUuids(String(count)).split("\n");
    assert.equal(values.length, count);
    assert.equal(new Set(values).size, count);
    assert.ok(values.every((value) => /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(value)));
  }
  for (const value of ["101", "0", "1.5", "", "2e1"]) assert.throws(() => transforms.generateUuids(value), /whole number/);
});

test("Regex Tester returns named groups, handles empty matches and caps large runs", () => {
  const matches = JSON.parse(transforms.regexMatches("Order #(?<id>\\d+)", "g", toolContent["regex-tester"].sample)).matches;
  assert.deepEqual(matches.map((match) => match.namedGroups.id), ["402", "1138"]);
  assert.deepEqual(JSON.parse(transforms.regexMatches("(?=.)", "gu", "😀a")).matches.map(({ index }) => index), [0, 2]);
  assert.equal(JSON.parse(transforms.regexMatches("a", "g", "a".repeat(1001))).stoppedAtLimit, true);
  assert.equal(JSON.parse(transforms.regexMatches("z", "g", "a")).message, "No matches.");
  assert.deepEqual(JSON.parse(transforms.regexMatches("a+", "d", "aa")).matches[0].indices, [[0, 2]]);
  assert.equal(JSON.parse(transforms.regexMatches("a+", "", "a".repeat(500001))).stoppedAtLimit, true);
  assert.throws(() => transforms.regexMatches("[", "g", ""), SyntaxError);
  const multiline = JSON.parse(transforms.regexMatches("^(ok)", "gim", "OK\nignore\nok")).matches;
  assert.deepEqual(multiline.map(({ index }) => index), [0, 10]);
});

test("Cron Generator previews weekday and timezone schedules and rejects invalid syntax", async () => {
  const now = new Date("2025-01-03T21:00:00Z");
  const preview = await converters.previewCron(toolContent["cron-generator"].sample, "America/New_York", now);
  assert.match(preview, /6 Jan 2025.+09:00/);
  assert.doesNotMatch(preview, /4 Jan 2025|5 Jan 2025/);
  assert.equal(preview.split("\n").length, 8);
  await assert.rejects(converters.previewCron("61 * * * *", "UTC", now));
  await assert.rejects(converters.previewCron("@reboot", "UTC", now), /five cron fields/);
  await assert.rejects(converters.previewCron("0 1 * * *", "Invalid/Zone", now), RangeError);
  const dstPreview = await converters.previewCron("0 9 * * *", "America/New_York", new Date("2025-03-08T00:00:00Z"));
  assert.match(dstPreview, /8 Mar 2025.+09:00.+GMT-5/);
  assert.match(dstPreview, /9 Mar 2025.+09:00.+GMT-4/);
});

test("cURL Converter accepts copied multiline commands and rejects unsupported or nonliteral input", () => {
  const output = curlToPython(toolContent["curl-to-python"].sample);
  assert.match(output, /"POST"/);
  assert.match(output, /"Content-Type":"application\/json"/);
  assert.match(output, /data="\{\\"name\\":\\"demo\\"\}"/);
  assert.match(curlToPython("curl -sS --compressed 'https://example.test?a=1' -G -d 'b=x+y'"), /example.test\?a=1&b=x\+y/);
  assert.match(curlToPython("curl https://example.test -I -L -u 'demo:pass'"), /"HEAD"[\s\S]+auth=\("demo", "pass"\)[\s\S]+allow_redirects=True/);
  assert.match(curlToPython("curl https://example.test --data-raw '-sS'"), /data="-sS"/);
  const bearer = curlToPython("curl 'https://example.test/items?q=a%20b' -H 'Authorization: Bearer demo-token'");
  assert.match(bearer, /"GET"[\s\S]+"https:\/\/example\.test\/items\?q=a%20b"/);
  assert.match(bearer, /"Authorization":"Bearer demo-token"/);
  assert.throws(() => curlToPython("curl https://example.test --data @payload.json"), /File arguments/);
  assert.throws(() => curlToPython('curl "$TARGET"'), /literal/);
  assert.throws(() => curlToPython("curl https://example.test --unsupported"), /Unsupported cURL option/);
});

test("JSON to TypeScript generates compilable types from unusual keys and mixed arrays", () => {
  const output = transforms.jsonToTypeScript('{"line-item":[null,{"label":"a","enabled":true},5],"empty":[]}');
  assert.match(output, /"line-item": Array<null \|/);
  assert.match(output, /"empty": Array<unknown>/);
  const result = ts.transpileModule(output, { reportDiagnostics: true, compilerOptions: { target: ts.ScriptTarget.ES2022 } });
  assert.deepEqual(result.diagnostics, []);
  assert.throws(() => transforms.jsonToTypeScript("{"), SyntaxError);
});

test("YAML Converter handles nested YAML, anchors and errors without losing large integers silently", async () => {
  const sample = await converters.yamlToJson(toolContent["yaml-to-json"].sample);
  assert.deepEqual(JSON.parse(sample).features, ["browser-only", "no-signup"]);
  const aliases = await converters.yamlToJson("common: &common { port: 80 }\ncopy: *common\n__proto__: literal");
  assert.equal(JSON.parse(aliases).copy.port, 80);
  assert.equal(JSON.parse(aliases).__proto__, "literal");
  await assert.rejects(converters.yamlToJson("a: 1\na: 2"), /unique/);
  await assert.rejects(converters.yamlToJson("value: 12345678901234567890"), /safe range/);
  await assert.rejects(converters.yamlToJson("123: value"), /keys must be strings/);
  await assert.rejects(converters.yamlToJson("x: !other value"));
});

test("SQL Formatter preserves comments and quoted strings while formatting common clauses", () => {
  assert.equal(formatSql(toolContent["sql-formatter"].sample), "SELECT id, email\nFROM customers\nWHERE active = true\nORDER BY id DESC;");
  const complex = formatSql("select $q$from 'inside'$q$, [from], 'where' -- SELECT\nfrom t left outer join u on t.id=u.id");
  assert.match(complex, /\$q\$from 'inside'\$q\$, \[from\], 'where' -- SELECT\nFROM t\nLEFT OUTER JOIN/);
  assert.throws(() => formatSql("select 'unfinished"), /Close/);
  assert.throws(() => formatSql("select (1"), /parentheses/);
});

test("HTML Formatter indents fragments and treats embedded source as text", async () => {
  assert.match(await converters.formatHtml(toolContent["html-formatter"].sample), /\n\s+<article/);
  const input = '<div><pre> a  b\n c</pre><script>window.demo = "<tag>";</script><span>Hi</span><span>there</span></div>';
  const output = await converters.formatHtml(input);
  assert.ok(output.includes(" a  b\n c"));
  assert.ok(output.includes('window.demo = "<tag>";'));
  await assert.rejects(converters.formatHtml("<div><span></div>"));
});

test("CSS Minifier keeps significant spacing, quoted strings, and license comments", async () => {
  assert.equal(await converters.minifyCss(toolContent["css-minifier"].sample), ".card{color:white;padding:1rem}@media (width >= 600px){.card{padding:2rem}}");
  const output = await converters.minifyCss('/*! keep */\n/* ordinary */\n.a .b { width: calc(1px + 2%); content: "a b"; }');
  assert.equal(output, '/*! keep */.a .b{width:calc(1px + 2%);content:"a b"}');
  await assert.rejects(converters.minifyCss(".a {"));
  await assert.rejects(converters.minifyCss("   "), /stylesheet/);
  assert.match(await converters.minifyCss(".x { color: red }\n/*# sourceMappingURL=demo.css.map */"), /sourceMappingURL=demo\.css\.map/);
});

test("Webhook Inspector creates, captures, lists and deletes a private inbox with bounded retention", async () => {
  const request = (method, headers, body) => new Request("https://toolbox.test/api/webhooks", { method, headers, body });
  assert.equal((await handleWebhook(request("POST"))).status, 400);
  const created = await handleWebhook(request("POST", { "x-devtoolbox-inbox": "create" }));
  assert.equal(created.status, 201);
  const { id, readToken, expiresAt } = await created.json();
  assert.notEqual(id, readToken);
  assert.ok(expiresAt > Date.now());
  const target = [id, "receive"];
  const eventsPath = [id, "events"];
  const privateHeaders = { authorization: "Bearer " + readToken };
  assert.equal((await handleWebhook(request("GET"), eventsPath)).status, 404);
  assert.equal((await handleWebhook(request("GET", { authorization: "Bearer " + "a".repeat(64) }), eventsPath)).status, 404);
  assert.equal((await handleWebhook(request("POST", undefined, "x".repeat(65537)), target)).status, 413);
  for (let index = 0; index < 22; index++) {
    const accepted = await handleWebhook(request("POST", {
      "content-type": "application/json", authorization: "Bearer synthetic", cookie: "debug=synthetic", "x-api-key": "synthetic",
    }, JSON.stringify({ index })), target);
    assert.equal(accepted.status, 202);
  }
  const latest = await handleWebhook(request("GET", privateHeaders), eventsPath);
  assert.equal(latest.headers.get("cache-control"), "no-store");
  const { events } = await latest.json();
  assert.equal(events.length, 20);
  assert.equal(events[0].method, "POST");
  assert.deepEqual(JSON.parse(events[0].body), { index: 21 });
  assert.deepEqual(events[0].headers, { "content-type": "application/json" });
  assert.equal((await handleWebhook(request("DELETE", privateHeaders), eventsPath)).status, 200);
  assert.equal((await handleWebhook(request("POST", undefined, "{}"), target)).status, 404);
});

test("Webhook Inspector expires inboxes and rejects arrivals after expiry", async (context) => {
  const request = (headers) => new Request("https://toolbox.test/api/webhooks", { method: "POST", headers });
  const created = await handleWebhook(request({ "x-devtoolbox-inbox": "create" }));
  const { id, expiresAt } = await created.json();
  context.mock.method(Date, "now", () => expiresAt);
  assert.equal((await handleWebhook(request(), [id, "receive"])).status, 404);
});

test("JSON Comparer ignores formatting and object key order and highlights nested changes by path", () => {
  assert.deepEqual(compareJson('{"a":1,"b":[true,null]}', ' { "b": [true,null], "a": 1 } ').counts, { added: 0, removed: 0, changed: 0 });
  const result = compareJson(
    '{"items":[1,2],"a/b~c":null,"obsolete":{"nested":true},"__proto__":1}',
    '{"items":[1,"2",3],"a/b~c":false,"new":{"nested":true}}',
  );
  assert.deepEqual(result.counts, { added: 2, removed: 2, changed: 2 });
  assert.deepEqual(result.differences.find(({ path }) => path === "/items/1"), { kind: "changed", path: "/items/1", before: 2, after: "2" });
  assert.ok(result.differences.some(({ path, kind, before }) => path === "/a~1b~0c" && kind === "changed" && before === null));
  assert.ok(result.differences.some(({ path, kind }) => path === "/__proto__" && kind === "removed"));
  assert.deepEqual(compareJson("null", "[]").differences, [{ kind: "changed", path: "", before: null, after: [] }]);
});

test("JSON Comparer names invalid input and counts differences beyond the detail limit", () => {
  assert.throws(() => compareJson("{", "{}"), /Original JSON is invalid/);
  assert.throws(() => compareJson("{}", ""), /Updated JSON is empty/);
  const result = compareJson("[]", JSON.stringify(Array(detailLimit + 1).fill(null)));
  assert.equal(result.counts.added, detailLimit + 1);
  assert.equal(result.differences.length, detailLimit);
});

test("JSON Comparer highlights source text by path on the matching side", () => {
  const original = '{ "CO": {"label": "None"}, "a/b~c": [1, 2], "removed": false }';
  const updated = '{ "added": null, "a/b~c":[1,3], "CO":{ "label":"Completed" } }';
  const { differences } = compareJson(original, updated);
  const highlights = (source, side) => jsonHighlightRanges(source, differences, side)
    .map(({ from, to, kind }) => [kind, source.slice(from, to)]);
  assert.deepEqual(highlights(original, "before"), [
    ["changed", '"label": "None"'], ["changed", "2"], ["removed", '"removed": false'],
  ]);
  assert.deepEqual(highlights(updated, "after"), [
    ["added", '"added": null'], ["changed", "3"], ["changed", '"label":"Completed"'],
  ]);
});

test("JSON Comparer highlights the effective repeated key, empty keys and the root", () => {
  const repeated = '{"":0,"\u0061":1,"a":2}';
  const next = '{"":1,"a":3}';
  const ranges = jsonHighlightRanges(repeated, compareJson(repeated, next).differences, "before");
  assert.deepEqual(ranges.map(({ from, to }) => repeated.slice(from, to)), ['"":0', '"a":2']);
  assert.deepEqual(jsonHighlightRanges(" null ", compareJson(" null ", "[]").differences, "before"), [
    { from: 1, to: 5, kind: "changed" },
  ]);
});

test("JSON previews, formatting and minification preserve original tokens", () => {
  const input = '{"id":9007199254740993,"value":1e400,"a":1,"a":2,"s":"a \\" , }","empty":[{},[]]}';
  const pretty = formatJson(input);
  assert.equal(formatJson(pretty, true), input);
  assert.equal(detectJson(input).output, pretty);
  assert.equal(formatJson(correctJsonCommas('{"id":9007199254740993,}'), true), '{"id":9007199254740993}');
  assert.throws(() => formatJson("{,}"), SyntaxError);
});

test("comparison detects lossy numbers and repeated keys without treating strings as numbers", () => {
  for (const literal of ["9007199254740993", "1e400", "1e-400", "0.10000000000000001"]) {
    assert.throws(() => compareJson("{}", '{"id":' + literal + '}'), /Updated JSON.*precision/);
  }
  assert.equal(compareJson('{"id":"9007199254740992"}', '{"id":"9007199254740993"}').counts.changed, 1);
  assert.equal(compareJson("1.00e2", "100").counts.changed, 0);
  assert.equal(compareJson('{"a":1,"\\u0061":2}', '{"a":2}').repeatedKeys, true);
  assert.equal(compareJson('[{"x":1},{"x":2}]', "[]").repeatedKeys, false);
});

test("marked CSS notices survive alongside source maps", async () => {
  const css = "/* @license MIT */ /*! keep */ /* @preserve x */ /* ordinary */ .x { color: red; }";
  assert.equal(await converters.minifyCss(css), "/* @license MIT *//*! keep *//* @preserve x */.x{color:red}");
});

test("interactive samples match the documented workflows", async () => {
  const changes = compareJson(...comparisonSamples).differences;
  assert.deepEqual(changes.map(({ path }) => path).sort(), ["/legacy", "/privacy", "/tools/2", "/version"]);
  for (const { path } of changes) assert.ok(toolRecipes["json-comparer"].output.includes(path));
  assert.ok(toolRecipes["webhook-inspector"].output.includes(webhookSample));
  assert.equal(transforms.urlEncode("C++ & tea", "Encode", true), "C%2B%2B+%26+tea");
  assert.equal(transforms.urlEncode("C++ & tea", "Encode", false), "C%2B%2B%20%26%20tea");
  assert.equal(JSON.parse(await converters.yamlToJson("release: 0042")).release, 42);
  const schedule = toolContent["cron-generator"].sample;
  const start = new Date("2025-03-07T12:00:00Z");
  const preview = await converters.previewCron(schedule, "America/New_York", start);
  assert.match(preview, /7 Mar 2025.+09:00.+GMT-5/);
  assert.match(preview, /10 Mar 2025.+09:00.+GMT-4/);
  const utc = await converters.previewCron(schedule, "UTC", start);
  assert.equal(utc.match(/09:00:00/g).length, 5);
  assert.ok(toolRecipes["cron-generator"].output.includes("09:00 UTC"));
});

test("article fixtures reproduce the published SQL, YAML and CSS results", async () => {
  const example = (slug) => guides.find((guide) => guide.slug === slug).sections[0].code;
  const sql = example("format-sql-queries");
  assert.equal(formatSql(sql.source), sql.result);
  const yaml = example("json-vs-yaml");
  assert.deepEqual(JSON.parse(await converters.yamlToJson(yaml.source)), JSON.parse(yaml.result));
  const css = example("css-minification");
  assert.equal(await converters.minifyCss(css.source), css.result);
});
