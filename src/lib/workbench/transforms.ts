export function validateJson(input: string) {
  const value: unknown = JSON.parse(input);
  const type = value === null ? "null" : Array.isArray(value) ? "array" : typeof value;
  return "Valid JSON\nRoot type: " + type;
}

function base64Bytes(input: string, urlSafe: boolean) {
  const trimmed = input.replace(/[\t\n\r ]/g, "");
  const alphabet = urlSafe ? /^[A-Za-z0-9_-]*={0,2}$/ : /^[A-Za-z0-9+/]*={0,2}$/;
  if (!alphabet.test(trimmed) || trimmed.length % 4 === 1 || (trimmed.includes("=") && trimmed.length % 4 !== 0)) {
    throw new Error("Enter valid " + (urlSafe ? "Base64URL" : "Base64") + " text.");
  }
  const bytes = atob(trimmed.replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(bytes, (character) => character.charCodeAt(0));
}

export function base64(input: string, action: string, urlSafe = false) {
  if (action === "Decode") {
    try {
      return new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(base64Bytes(input, urlSafe));
    } catch (error) {
      if (error instanceof TypeError) throw new Error("The decoded bytes are not UTF-8 text.");
      throw error;
    }
  }
  const bytes = new TextEncoder().encode(input);
  const binary = Array.from(bytes, (byte) => String.fromCharCode(byte)).join("");
  const encoded = btoa(binary);
  return urlSafe ? encoded.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "") : encoded;
}

export function decodeJwt(input: string) {
  const parts = input.trim().split(".");
  if (parts.length !== 3 || !parts[0] || !parts[1] || !parts.every((part) => /^[A-Za-z0-9_-]*$/.test(part))) {
    throw new Error("Enter a three-part compact JWT (header.payload.signature).");
  }
  const [header, payload] = parts.slice(0, 2).map((part) => {
    const object: unknown = JSON.parse(base64(part, "Decode", true));
    if (!object || typeof object !== "object" || Array.isArray(object)) throw new Error("JWT header and claims must be JSON objects.");
    return object;
  });
  const dates = Object.fromEntries(["iat", "nbf", "exp"].flatMap((claim) => {
    const seconds = (payload as Record<string, unknown>)[claim];
    if (typeof seconds !== "number") return [];
    const date = new Date(seconds * 1000);
    return Number.isFinite(date.getTime()) ? [[claim, date.toISOString()]] : [];
  }));
  return JSON.stringify({ header, payload, claimDatesUtc: dates, signatureVerified: false }, null, 2);
}

export function urlEncode(input: string, action: string, form: boolean) {
  if (action === "Decode") {
    try {
      return decodeURIComponent(form ? input.replace(/\+/g, " ") : input);
    } catch {
      throw new Error("Check that every percent escape contains two hexadecimal digits and encodes valid UTF-8.");
    }
  }
  return form ? new URLSearchParams({ value: input }).toString().slice(6) : encodeURIComponent(input);
}

export function generateUuids(input: string) {
  const count = Number(input);
  if (!/^\d+$/.test(input.trim()) || !Number.isInteger(count) || count < 1 || count > 100) {
    throw new Error("Enter a whole number from 1 to 100.");
  }
  if (!globalThis.crypto?.randomUUID) throw new Error("UUID generation requires HTTPS or localhost.");
  return Array.from({ length: count }, () => crypto.randomUUID()).join("\n");
}

function inferType(value: unknown, depth = 0): string {
  if (depth > 40) throw new Error("The JSON is nested too deeply to generate a readable type.");
  if (value === null) return "null";
  if (Array.isArray(value)) {
    const types = [...new Set(value.map((item: unknown) => inferType(item, depth + 1)))];
    return "Array<" + (types.join(" | ") || "unknown") + ">";
  }
  if (typeof value === "object") {
    const indent = "  ".repeat(depth);
    const properties = Object.entries(value).map(([key, child]) =>
      indent + "  " + JSON.stringify(key) + ": " + inferType(child, depth + 1) + ";"
    );
    return properties.length ? "{\n" + properties.join("\n") + "\n" + indent + "}" : "Record<string, never>";
  }
  return typeof value;
}

export function jsonToTypeScript(input: string) {
  return "export type Root = " + inferType(JSON.parse(input)) + ";\n";
}

export function regexMatches(pattern: string, flags: string, input: string) {
  const regex = new RegExp(pattern, flags);
  const matches = [];
  let reportedCharacters = 0;
  let exceededOutputLimit = false;
  while (matches.length < 1000) {
    const match = regex.exec(input);
    if (!match) break;
    const groups = match.slice(1);
    // Named groups repeat values already present in the positional groups.
    reportedCharacters += match[0].length + groups.reduce((size, group) => size + (group?.length ?? 0) + 1, 0) * 2;
    if (reportedCharacters > 500_000) {
      exceededOutputLimit = true;
      break;
    }
    matches.push({ index: match.index, match: match[0], groups, namedGroups: match.groups, indices: match.indices });
    if (!regex.global) break;
    if (!match[0]) {
      const point = input.codePointAt(regex.lastIndex);
      regex.lastIndex += (regex.unicode || flags.includes("v")) && point !== undefined && point > 0xffff ? 2 : 1;
    }
  }
  const stoppedAtLimit = matches.length === 1000 || exceededOutputLimit;
  const message = stoppedAtLimit ? "Stopped at the match or output limit." : matches.length ? undefined : "No matches.";
  return JSON.stringify({ matches, stoppedAtLimit, message }, null, 2);
}
