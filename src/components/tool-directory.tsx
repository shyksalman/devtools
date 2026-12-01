"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { tools, type Tool, type ToolCategory } from "@/lib/tools";

export type ToolCardCopy = Partial<Record<string, Partial<Pick<Tool, "name" | "description">>>>;

const categoryColors: Record<ToolCategory, string> = {
  JSON: "--c-json", Security: "--c-sec", Encoding: "--c-enc",
  Generators: "--c-gen", Converters: "--c-con", Testing: "--c-test",
};

const glyphs: Record<string, string> = {
  "json-formatter": "{ }", "json-validator": "ok", "json-comparer": "!=", "jwt-decoder": "JWT",
  base64: "64", "url-encoder": "%", "uuid-generator": "ID", "cron-generator": "*/5",
  "curl-to-python": "py", "json-to-typescript": "TS", "yaml-to-json": "yml", "sql-formatter": "SQL",
  "html-formatter": "<>", "css-minifier": "css", "regex-tester": ".*", "webhook-inspector": "hook",
};

const availableTools = tools.filter((tool) => tool.status === "available");
const groups = Object.keys(categoryColors) as ToolCategory[];

function categoryStyle(category: ToolCategory): CSSProperties {
  return { "--c": `var(${categoryColors[category]})` } as CSSProperties;
}

export function ToolDirectory({ cardCopy }: { cardCopy: ToolCardCopy }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<ToolCategory | "All">("All");
  const search = useRef<HTMLInputElement>(null);
  const term = query.trim().toLowerCase();
  const filtered = availableTools.filter((tool) =>
    (category === "All" || tool.category === category) &&
    [tool.name, tool.description, tool.category, cardCopy[tool.slug]?.name, cardCopy[tool.slug]?.description]
      .join(" ").toLowerCase().includes(term),
  );

  useEffect(() => {
    function focusSearch(event: KeyboardEvent) {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.key !== "/") return;
      if (event.target instanceof HTMLElement &&
        (event.target.isContentEditable || event.target.closest("input, textarea, select"))) return;
      event.preventDefault();
      search.current?.focus();
    }
    document.addEventListener("keydown", focusSearch);
    return () => document.removeEventListener("keydown", focusSearch);
  }, []);

  return (
    <section className="block" id="tools" aria-labelledby="tools-h">
      <h2 id="tools-h">All tools</h2>
      <p className="sub">{availableTools.length} free tools grouped by what you’re trying to do. No account needed.</p>
      <div className="find">
        <div className="search">
          <input ref={search} value={query} onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => { if (event.key === "Escape") setQuery(""); }}
            aria-label="Search developer tools" placeholder={`Search ${availableTools.length} tools`} autoComplete="off" />
          <kbd aria-hidden="true">/</kbd>
        </div>
        <div className="cats" role="group" aria-label="Filter by category">
          {(["All", ...groups] as const).map((item) => (
            <button key={item} type="button" aria-pressed={category === item}
              onClick={() => setCategory(item)} style={item === "All" ? undefined : categoryStyle(item)}>
              {item !== "All" && <i aria-hidden="true" />}{item}
              <span>{item === "All" ? availableTools.length : availableTools.filter((tool) => tool.category === item).length}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="groups">
        {groups.map((group) => {
          const entries = filtered.filter((tool) => tool.category === group);
          if (!entries.length) return null;
          return (
            <div className="group" style={categoryStyle(group)} key={group}>
              <h3><i aria-hidden="true" />{group === "Converters" ? "Converters & formatters" : group}</h3>
              <ul>
                {entries.map((tool) => (
                  <li key={tool.slug}>
                    <Link href={`/tools/${tool.slug}`}>
                      <span className="glyph" aria-hidden="true">{glyphs[tool.slug]}</span>
                      <strong>{cardCopy[tool.slug]?.name ?? tool.name}</strong>
                      <span>{cardCopy[tool.slug]?.description ?? tool.description}{tool.slug === "webhook-inspector" && <><br /><span className="flag">Stores requests on our server for 30 minutes</span></>}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
      {!filtered.length && <p className="empty" role="status">No tools match “{query}”. Clear the search or choose All.</p>}
    </section>
  );
}
