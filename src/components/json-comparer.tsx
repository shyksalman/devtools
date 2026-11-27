"use client";

import { Fragment, useMemo, useState, type FormEvent } from "react";
import { compareJson, detailLimit, type JsonDifference } from "@/lib/workbench/json-compare";
import { jsonHighlightRanges } from "@/lib/workbench/json-highlight";

const examples = [
  '{\n  "project": "DevToolBox",\n  "version": 1,\n  "tools": ["format", "validate"],\n  "legacy": true\n}',
  '{\n  "project": "DevToolBox",\n  "version": 2,\n  "tools": ["format", "validate", "compare"],\n  "privacy": "local"\n}',
];
const kinds = ["added", "removed", "changed"] as const;
const badges = {
  added: "border-emerald-400/30 bg-emerald-400/10 text-emerald-200",
  removed: "border-rose-400/30 bg-rose-400/10 text-rose-200",
  changed: "border-amber-400/30 bg-amber-400/10 text-amber-200",
};
const control = "rounded-lg border border-line px-3 py-2 text-sm hover:border-accent focus-visible:outline-accent";

function HighlightedJson({ label, source, ranges }: {
  label: string;
  source: string;
  ranges: ReturnType<typeof jsonHighlightRanges>;
}) {
  let offset = 0;
  const segments = ranges.map(({ from, to, kind }) => {
    const unchanged = source.slice(offset, from);
    offset = to;
    return (
      <Fragment key={from}>
        {unchanged}
        <mark className={"rounded outline outline-1 outline-current " + badges[kind]} title={kind} data-difference={kind}>{source.slice(from, to)}</mark>
      </Fragment>
    );
  });
  return (
    <div className="min-w-0">
      <p className="mb-2 text-sm font-medium">{label}</p>
      <pre aria-label={label} tabIndex={0} className="h-72 overflow-auto whitespace-pre rounded-xl border border-line bg-canvas p-3 font-mono text-sm leading-6 focus-visible:outline-accent">{segments}{source.slice(offset)}</pre>
    </div>
  );
}

function ComparedValue({ value }: { value: JsonDifference["before"] }) {
  if (value === undefined) return <p className="text-sm italic text-muted">Missing</p>;
  let text: string;
  try {
    text = JSON.stringify(value, null, 2);
  } catch {
    return <p className="text-sm text-muted">This value is too deeply nested to display.</p>;
  }
  return (
    <>
      <pre className="max-h-44 overflow-auto whitespace-pre-wrap break-all text-xs leading-5">{text.slice(0, 4000)}</pre>
      {text.length > 4000 && <p className="mt-2 text-xs text-muted">Preview shows the first 4,000 characters.</p>}
    </>
  );
}

export function JsonComparer() {
  const [original, setOriginal] = useState("");
  const [updated, setUpdated] = useState("");
  const [result, setResult] = useState<ReturnType<typeof compareJson> | null>(null);
  const [showHighlights, setShowHighlights] = useState(false);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<"all" | (typeof kinds)[number]>("all");

  function resetResults() {
    setResult(null);
    setShowHighlights(false);
    setError("");
    setFilter("all");
  }

  function compare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    resetResults();
    try {
      const comparison = compareJson(original, updated);
      setResult(comparison);
      setShowHighlights(comparison.differences.length > 0);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Could not compare these documents.");
    }
  }

  const total = result ? kinds.reduce((sum, kind) => sum + result.counts[kind], 0) : 0;
  const visible = result?.differences.filter((entry) => filter === "all" || entry.kind === filter) ?? [];
  const highlights = useMemo(() => result?.differences.length ? {
    original: jsonHighlightRanges(original, result.differences, "before"),
    updated: jsonHighlightRanges(updated, result.differences, "after"),
  } : null, [original, updated, result]);

  return (
    <section aria-label="JSON comparison workspace" className="rounded-2xl border border-line bg-panel/60 p-4 sm:p-5">
      <form onSubmit={compare}>
        <div className="mb-4 flex flex-wrap gap-2">
          <button type="submit" className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-canvas focus-visible:outline-white">Compare JSON</button>
          {highlights && <button type="button" className={control} onClick={() => setShowHighlights(!showHighlights)}>
            {showHighlights ? "Edit inputs" : "Show highlights"}
          </button>}
          <button type="button" className={control} onClick={() => { setOriginal(examples[0]); setUpdated(examples[1]); resetResults(); }}>Load example</button>
          <button type="button" className={control} onClick={() => { setOriginal(updated); setUpdated(original); resetResults(); }}>Swap</button>
          <button type="button" className={control} onClick={() => { setOriginal(""); setUpdated(""); resetResults(); }}>Clear</button>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {showHighlights && highlights ? (
            <>
              <HighlightedJson label="Original JSON" source={original} ranges={highlights.original.filter(({ kind }) => filter === "all" || kind === filter)} />
              <HighlightedJson label="Updated JSON" source={updated} ranges={highlights.updated.filter(({ kind }) => filter === "all" || kind === filter)} />
            </>
          ) : ([
            ["Original JSON", original, setOriginal],
            ["Updated JSON", updated, setUpdated],
          ] as const).map(([label, value, setter]) => (
            <label key={label} className="grid min-w-0 gap-2 text-sm font-medium">
              {label}
              <textarea rows={11} value={value} spellCheck={false} autoCapitalize="off" autoCorrect="off"
                className="w-full resize-y overflow-auto rounded-xl border border-line bg-canvas p-3 font-mono text-sm leading-6 focus:border-accent focus:outline-none"
                onChange={(event) => { setter(event.target.value); resetResults(); }} />
            </label>
          ))}
        </div>
      </form>
      {error && <p role="alert" className="mt-4 break-words rounded-lg border border-rose-400/30 p-3 text-sm text-rose-200">{error}</p>}
      <div role="status" className={result ? "mt-6 text-sm text-muted" : "sr-only"}>
        {result && (total === 0 ? "The JSON values are identical." : total + (total === 1 ? " difference found." : " differences found."))}
      </div>
      {result && (
        <div aria-label="Comparison results">
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" aria-pressed={filter === "all"} onClick={() => setFilter("all")} className={control + (filter === "all" ? " ring-1 ring-accent" : "")}>All {total}</button>
            {kinds.map((kind) => (
              <button key={kind} type="button" aria-pressed={filter === kind} onClick={() => setFilter(kind)}
                className={control + " capitalize " + badges[kind] + (filter === kind ? " ring-1 ring-accent" : "")}>
                {kind} {result.counts[kind]}
              </button>
            ))}
          </div>
          {kinds.some((kind) => result.counts[kind] > detailLimit) && (
            <p className="mt-3 text-sm text-muted">Counts include every difference. Highlights and details show up to {detailLimit} per category.</p>
          )}
          {total > 0 && visible.length === 0 && <p className="mt-3 text-sm text-muted">No differences in this category.</p>}
          <ul className="mt-4 space-y-3">
            {visible.map(({ kind, path, before, after }) => (
              <li key={path} className="min-w-0 rounded-xl border border-line bg-canvas p-3">
                <div className="mb-3 flex flex-wrap items-baseline gap-2">
                  <span className={"rounded border px-2 py-1 text-xs capitalize " + badges[kind]}>{kind}</span>
                  <code className="min-w-0 max-w-full break-all text-sm">{path || "(root)"}</code>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  <div className={"min-w-0 rounded-lg border p-3 " + (before === undefined ? "border-line text-muted" : badges.removed)}>
                    <h3 className="mb-1 text-xs font-semibold">Original</h3><ComparedValue value={before} />
                  </div>
                  <div className={"min-w-0 rounded-lg border p-3 " + (after === undefined ? "border-line text-muted" : badges.added)}>
                    <h3 className="mb-1 text-xs font-semibold">Updated</h3><ComparedValue value={after} />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
