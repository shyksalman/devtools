function shellArguments(input: string) {
  const args: string[] = [];
  let word = "";
  let active = false;
  let quote = "";
  for (let index = 0; index < input.length; index++) {
    const character = input[index];
    if (!quote && (character === "\n" || character === "\r")) {
      if (input.slice(index).trim()) throw new Error("Use a backslash to continue a cURL command on the next line.");
    }
    if (!quote && /\s/.test(character)) {
      if (active) args.push(word);
      word = "";
      active = false;
      continue;
    }
    const previousActive: boolean = active;
    active = true;
    if (character === quote) {
      quote = "";
    } else if (!quote && (character === "'" || character === '"')) {
      quote = character;
    } else if (character === "\\" && quote !== "'") {
      const next = input[++index];
      if (next === undefined) throw new Error("Remove the unfinished backslash.");
      if (next === "\r" && input[index + 1] === "\n") {
        index++;
        active = previousActive;
      } else if (next === "\n") {
        active = previousActive;
      } else {
        word += quote === '"' && !/["\\$\x60]/.test(next) ? "\\" + next : next;
      }
    } else {
      if ((quote !== "'" && /[$\x60]/.test(character)) || (!quote && /[|;&<>#*?()[\]{}~]/.test(character))) {
        throw new Error("Paste a literal cURL command. Quote URLs and values and replace shell expansions with literal text.");
      }
      word += character;
    }
  }
  if (quote) throw new Error("Close the quoted argument.");
  if (active) args.push(word);
  return args;
}

const switches: Record<string, string> = {
  "-X": "--request", "-H": "--header", "-d": "--data", "-u": "--user", "-b": "--cookie",
  "-A": "--user-agent", "-e": "--referer", "-L": "--location", "-G": "--get",
  "-I": "--head", "-s": "--silent", "-S": "--show-error", "-m": "--max-time", "-g": "--globoff",
};

export function curlToPython(input: string) {
  const args = shellArguments(input.trim());
  if (args.shift() !== "curl") throw new Error("Paste a command starting with curl.");
  let url = "";
  let method = "";
  let follow = false;
  let get = false;
  let head = false;
  let globoff = false;
  let jsonBody = false;
  let timeout = 30;
  let auth: [string, string] | undefined;
  const data: string[] = [];
  const headers = new Map<string, [string, string]>();
  const setHeader = (key: string, value: string) => {
    if (!/^[!#$%&'*+.^_\x60|~0-9A-Za-z-]+$/.test(key) || /[\r\n\0]/.test(value)) {
      throw new Error("Check the HTTP header name and value.");
    }
    const normalized = key.toLowerCase();
    if (headers.has(normalized)) throw new Error("Python requests expects unique header names. Combine repeated headers first.");
    headers.set(normalized, [key, value]);
  };
  const setUrl = (value: string) => {
    if (url) throw new Error("Convert one URL at a time.");
    url = value;
  };

  for (let index = 0; index < args.length; index++) {
    const argument = args[index];
    if (argument === "-sS" || argument === "-Ss") continue;
    if (!argument.startsWith("-")) {
      setUrl(argument);
      continue;
    }
    const match = /^(--[^=]+)(?:=([\s\S]*))?$|^(-.)([\s\S]*)$/.exec(argument);
    const rawOption = match?.[1] ?? match?.[3] ?? argument;
    const option = Object.hasOwn(switches, rawOption) ? switches[rawOption] : rawOption;
    const inline = match?.[2] ?? (match?.[4] || undefined);
    if (["--location", "--silent", "--show-error", "--get", "--head", "--compressed", "--globoff"].includes(option)) {
      if (inline !== undefined) throw new Error("Use separate flags, such as -s -S.");
      follow ||= option === "--location";
      get ||= option === "--get";
      head ||= option === "--head";
      globoff ||= option === "--globoff";
      continue;
    }
    if (!["--url", "--request", "--header", "--data", "--data-raw", "--data-binary", "--json", "--user", "--cookie", "--user-agent", "--referer", "--max-time"].includes(option)) {
      throw new Error("Unsupported cURL option: " + rawOption);
    }
    const value = inline ?? args[++index];
    if (value === undefined) throw new Error("Add a value for " + rawOption + ".");
    switch (option) {
      case "--url": setUrl(value); break;
      case "--request":
        if (!/^[A-Za-z]+$/.test(value)) throw new Error("Enter a valid HTTP method.");
        if (value !== value.toUpperCase()) throw new Error("Use an uppercase HTTP method for Python requests.");
        method = value;
        break;
      case "--header": {
        const colon = value.indexOf(":");
        if (colon < 1 || !value.slice(colon + 1).trim()) throw new Error("Use a non-empty Name: value header.");
        setHeader(value.slice(0, colon).trim(), value.slice(colon + 1).trim());
        break;
      }
      case "--user": {
        const colon = value.indexOf(":");
        if (colon < 0) throw new Error("Use username:password for basic authentication.");
        auth = [value.slice(0, colon), value.slice(colon + 1)];
        break;
      }
      case "--cookie":
        if (!value.includes("=")) throw new Error("Use literal cookies such as session=example.");
        setHeader("Cookie", value);
        break;
      case "--user-agent": setHeader("User-Agent", value); break;
      case "--referer": setHeader("Referer", value); break;
      case "--max-time":
        timeout = Number(value);
        if (!/^\d+(?:\.\d+)?$/.test(value) || !Number.isFinite(timeout) || timeout <= 0) throw new Error("Use a positive timeout in seconds.");
        break;
      default:
        if (option !== "--data-raw" && value.startsWith("@")) throw new Error("Paste a literal body. File arguments are unsupported.");
        if (option === "--data" && /[\r\n]/.test(value)) throw new Error("Use --data-raw for a literal multiline request body.");
        if (option === "--json" && data.length) throw new Error("Use one --json body without additional data flags.");
        if (jsonBody) throw new Error("Use one --json body without additional data flags.");
        jsonBody = option === "--json";
        data.push(value);
    }
  }

  if (!/^https?:\/\//i.test(url)) throw new Error("Provide an absolute HTTP or HTTPS URL.");
  const target = new URL(url);
  if (target.username || target.password) throw new Error("Use --user for basic authentication.");
  if (!globoff && /[\[\]{}]/.test(url.replace(target.host, ""))) {
    throw new Error("cURL URL ranges are unsupported. Use --globoff for literal brackets or braces.");
  }
  if (head && (get || data.length)) throw new Error("Use --head without --get or body flags.");
  if (jsonBody) {
    if (!headers.has("content-type")) setHeader("Content-Type", "application/json");
    if (!headers.has("accept")) setHeader("Accept", "application/json");
  } else if (data.length && !get && !headers.has("content-type")) {
    setHeader("Content-Type", "application/x-www-form-urlencoded");
  }
  if (get && data.length) {
    const hash = url.indexOf("#");
    const base = hash < 0 ? url : url.slice(0, hash);
    url = base + (base.endsWith("?") || base.endsWith("&") ? "" : base.includes("?") ? "&" : "?") + data.join("&") + (hash < 0 ? "" : url.slice(hash));
  }
  if (auth && headers.has("authorization")) throw new Error("Choose --user or an Authorization header.");
  const pythonString = (value: string) => JSON.stringify(value);
  const parameters = [pythonString(method || (head ? "HEAD" : get || !data.length ? "GET" : "POST")), pythonString(url)];
  if (headers.size) parameters.push("headers=" + JSON.stringify(Object.fromEntries(headers.values())));
  if (auth) parameters.push("auth=(" + auth.map(pythonString).join(", ") + ")");
  if (data.length && !get) parameters.push("data=" + pythonString(data.join("&")) + '.encode("utf-8")');
  parameters.push("allow_redirects=" + (follow ? "True" : "False"), "timeout=" + timeout);
  return "import requests\n\nresponse = requests.request(\n    " + parameters.join(",\n    ") + ",\n)\nprint(response.status_code)\nprint(response.text)\n";
}
