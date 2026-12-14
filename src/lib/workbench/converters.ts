export async function yamlToJson(input: string) {
  if (!input.trim()) throw new Error("Enter a YAML document.");
  const { parseDocument } = await import("yaml");
  const document = parseDocument(input, { intAsBigInt: true, schema: "core", uniqueKeys: true });
  if (document.errors.length) throw document.errors[0];
  if (document.warnings.length) throw document.warnings[0];
  return JSON.stringify(document.toJS({ mapAsMap: true, maxAliasCount: 50 }), (_key, value: unknown) => {
    if (value instanceof Map) {
      for (const key of value.keys()) {
        if (typeof key !== "string") throw new Error("JSON object keys must be strings. Quote non-string YAML keys.");
      }
      return Object.fromEntries(value);
    }
    if (typeof value === "bigint") {
      const number = Number(value);
      if (!Number.isSafeInteger(number)) throw new Error("Quote integers outside JavaScript’s safe range to preserve them as strings.");
      return number;
    }
    if (typeof value === "number" && !Number.isFinite(value)) throw new Error("NaN and infinity cannot be represented in JSON.");
    return value;
  }, 2);
}

export async function formatHtml(input: string) {
  if (!input.trim()) throw new Error("Enter HTML markup.");
  const [{ format }, html] = await Promise.all([import("prettier/standalone"), import("prettier/plugins/html")]);
  return format(input, { parser: "html", plugins: [html], htmlWhitespaceSensitivity: "css", embeddedLanguageFormatting: "off" });
}

export async function minifyCss(input: string) {
  if (!input.trim()) throw new Error("Enter a stylesheet.");
  const { parse } = await import("postcss");
  const root = parse(input, { from: undefined });
  root.walk((node) => {
    node.raws.before = "";
    if (node.type === "decl") {
      node.raws.between = ":";
      node.raws.important = "!important";
    }
    if (node.type === "atrule" || node.type === "rule") node.raws.between = "";
    if ("nodes" in node) {
      node.raws.after = "";
      node.raws.semicolon = false;
    }
    if (node.type === "comment") {
      const notice = /^!|@(?:license|preserve)\b/i.test(node.text);
      const sourceMap = /^[#@]\s*sourceMappingURL=/.test(node.text);
      if (!notice && !sourceMap) node.remove();
    }
  });
  root.raws.after = "";
  return root.toString();
}

export async function previewCron(input: string, timezone: string, now = new Date()) {
  const expression = input.trim().replace(/\s+/g, " ");
  if (!/^(?:[\w*,/-]+ ){4}[\w*,/-]+$/.test(expression)) {
    throw new Error("Use five cron fields: minute, hour, day of month, month and day of week.");
  }
  const tz = timezone.trim() || "UTC";
  const dateFormat = new Intl.DateTimeFormat("en-GB", {
    timeZone: tz, dateStyle: "medium", timeStyle: "long", hourCycle: "h23",
  });
  const { CronExpressionParser } = await import("cron-parser");
  const schedule = CronExpressionParser.parse(expression, { tz, currentDate: now });
  const times = schedule.take(5);
  if (!times.length) throw new Error("No future runs found. Check the day and month fields.");
  return expression + "\n\nNext runs (" + tz + ")\n" + times.map((time) => dateFormat.format(time.toDate())).join("\n");
}
