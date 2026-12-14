// JSON.parse validates syntax. Read the original tokens to preserve exact numbers,
// escape sequences, property order and repeated names when changing whitespace.
const tokens = /"(?:[^"\\]|\\.)*"|[{}\[\],:]|[^\s{}\[\],:"]+/g;

export function formatJson(input: string, compact = false) {
  JSON.parse(input);
  const parts: string[] = [];
  let depth = 0;
  let previous = "";
  for (const [token] of input.matchAll(tokens)) {
    if (!compact) {
      const closing = token === "]" || token === "}";
      const afterOpen = previous === "[" || previous === "{";
      if (closing) depth--;
      const emptyContainer = closing && afterOpen;
      if (!emptyContainer && (closing || afterOpen || previous === ",")) {
        parts.push("\n", "  ".repeat(depth));
      } else if (previous === ":") {
        parts.push(" ");
      }
      if (token === "[" || token === "{") {
        depth++;
        if (depth > 512) throw new Error("JSON is too deeply nested to indent. Try Minify.");
      }
    }
    parts.push(token);
    previous = token;
  }
  return parts.join("");
}

// Equivalent spellings such as 1.00 and 1e0 should compare equally.
function decimalKey(text: string) {
  const [mantissa, exponent = "0"] = text.toLowerCase().split("e");
  const [whole, fraction = ""] = mantissa.replace(/^-/, "").split(".");
  const digits = (whole + fraction).replace(/^0+/, "");
  if (!digits) return "0";
  let end = digits.length;
  while (digits[end - 1] === "0") end--;
  const scale = Number(exponent) - fraction.length + digits.length - end;
  return digits.slice(0, end) + "e" + scale;
}

// Only call after syntax validation. Scope duplicate names to their own object.
export function inspectComparisonInput(input: string) {
  const objects: Set<string>[] = [];
  let repeated = false;
  let previous = "";
  for (const [token] of input.matchAll(tokens)) {
    if (token === "{") objects.push(new Set());
    if (token === "}") objects.pop();
    if (token === ":") {
      const names = objects[objects.length - 1];
      const name = JSON.parse(previous);
      if (names.has(name)) repeated = true;
      names.add(name);
    }
    if (/^[-0-9]/.test(token)) {
      const number = Number(token);
      const unsafeInteger = Number.isInteger(number) && !Number.isSafeInteger(number);
      const rounded = token !== String(number) && decimalKey(token) !== decimalKey(String(number));
      if (!Number.isFinite(number) || unsafeInteger || rounded) {
        throw new Error("A number exceeds reliable comparison precision. Quote exact identifiers or high-precision values in both documents.");
      }
    }
    previous = token;
  }
  return { repeated };
}
