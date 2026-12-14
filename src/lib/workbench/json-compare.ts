import { inspectComparisonInput } from "./json-text";

type JsonValue = null | boolean | number | string | JsonValue[] | { [key: string]: JsonValue };
type DifferenceKind = "added" | "removed" | "changed";

export type JsonDifference = {
  kind: DifferenceKind;
  path: string;
  before?: JsonValue;
  after?: JsonValue;
};

type Location = { parent: Location | null; key: string };
type Work = { location: Location | null; before?: JsonValue; after?: JsonValue };

export const detailLimit = 250;

function parse(input: string, side: string) {
  if (!input.trim()) throw new Error(side + " JSON is empty.");
  if (input.length > 1_000_000) throw new Error(side + " JSON exceeds 1,000,000 characters.");
  let value: JsonValue;
  try {
    value = JSON.parse(input);
  } catch (error) {
    throw new Error(side + " JSON is invalid. " + (error instanceof Error ? error.message : ""));
  }
  try {
    return { value, ...inspectComparisonInput(input) };
  } catch (error) {
    throw new Error(side + " JSON: " + (error instanceof Error ? error.message : "Check numeric precision."));
  }
}

function pointer(location: Location | null) {
  const parts = [];
  while (location) {
    parts.push(location.key.replace(/~/g, "~0").replace(/\//g, "~1"));
    location = location.parent;
  }
  return parts.length ? "/" + parts.reverse().join("/") : "";
}

export function compareJson(left: string, right: string) {
  const counts = { added: 0, removed: 0, changed: 0 };
  const differences: JsonDifference[] = [];
  const original = parse(left, "Original");
  const updated = parse(right, "Updated");
  const pending: Work[] = [{ location: null, before: original.value, after: updated.value }];

  while (pending.length) {
    const { location, before, after } = pending.pop()!;
    if (before === after) continue;
    if (Array.isArray(before) && Array.isArray(after)) {
      for (let index = Math.max(before.length, after.length) - 1; index >= 0; index--) {
        pending.push({ location: { parent: location, key: String(index) }, before: before[index], after: after[index] });
      }
      continue;
    }
    if (before && after && typeof before === "object" && typeof after === "object" &&
      !Array.isArray(before) && !Array.isArray(after)) {
      const keys = [...new Set([...Object.keys(before), ...Object.keys(after)])];
      for (let index = keys.length - 1; index >= 0; index--) {
        const key = keys[index];
        pending.push({
          location: { parent: location, key },
          before: Object.hasOwn(before, key) ? before[key] : undefined,
          after: Object.hasOwn(after, key) ? after[key] : undefined,
        });
      }
      continue;
    }
    const kind = before === undefined ? "added" : after === undefined ? "removed" : "changed";
    if (++counts[kind] <= detailLimit) differences.push({ kind, path: pointer(location), before, after });
  }

  return { counts, differences, repeatedKeys: original.repeated || updated.repeated };
}
