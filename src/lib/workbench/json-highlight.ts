import { jsonLanguage } from "@codemirror/lang-json";
import type { JsonDifference } from "./json-compare";

type Kind = JsonDifference["kind"];
type SyntaxNode = ReturnType<typeof jsonLanguage.parser.parse>["topNode"];
type Path = { children: Map<string, Path>; kind?: Kind };
type Range = { from: number; to: number; kind: Kind };

export function jsonHighlightRanges(source: string, differences: JsonDifference[], side: "before" | "after"): Range[] {
  const root: Path = { children: new Map() };
  for (const difference of differences) {
    if (difference[side] === undefined) continue;
    let path = root;
    for (const part of difference.path.split("/").slice(1)) {
      const key = part.replace(/~1/g, "/").replace(/~0/g, "~");
      let child = path.children.get(key);
      if (!child) {
        child = { children: new Map() };
        path.children.set(key, child);
      }
      path = child;
    }
    path.kind = difference.kind;
  }
  if (!root.kind && !root.children.size) return [];
  const value = jsonLanguage.parser.parse(source).topNode.firstChild;
  if (!value) return [];

  const ranges: Range[] = [];
  const pending = [{ node: value, path: root, span: value }];
  while (pending.length) {
    const { node, path, span } = pending.pop()!;
    if (path.kind) {
      ranges.push({ from: span.from, to: span.to, kind: path.kind });
      continue;
    }

    if (node.name === "Object") {
      // JSON.parse keeps the last occurrence when an object repeats a key.
      const matches = new Map<string, SyntaxNode>();
      for (let property = node.firstChild; property; property = property.nextSibling) {
        const name = property.getChild("PropertyName");
        if (!name) continue;
        const key = JSON.parse(source.slice(name.from, name.to)) as string;
        if (path.children.has(key)) matches.set(key, property);
      }
      for (const [key, property] of matches) {
        const value = property.lastChild;
        if (value) pending.push({ node: value, path: path.children.get(key)!, span: property });
      }
    } else if (node.name === "Array") {
      let index = 0;
      for (let child = node.firstChild; child; child = child.nextSibling) {
        if (child.name === "[" || child.name === "]" || child.name === ",") continue;
        const target = path.children.get(String(index++));
        if (target) pending.push({ node: child, path: target, span: child });
      }
    }
  }
  return ranges.sort((left, right) => left.from - right.from);
}
