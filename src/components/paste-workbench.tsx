"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { curlSample, jwtSample } from "@/lib/workbench/samples";
import { detectInput, detectJson, previewLimit, type Detection } from "@/lib/workbench/detect";
import { tools } from "@/lib/tools";

const samples = {
  JSON: '{"project":"DevToolBox","fast":true,"version":2,"tools":["format","validate","convert"],"owner":null}',
  JWT: jwtSample,
  cURL: curlSample,
  Cron: "30 9 * * 1-5",
  SQL: "select u.id, u.name, count(o.id) as orders from users u left join orders o on o.user_id = u.id where u.active = 1 group by u.id, u.name order by orders desc limit 10",
  Base64: "SGVsbG8sIERldlRvb2xCb3gh",
  URL: "https://shop.example.com/search?q=usb%20c%20cable&sort=price&page=2",
};

const initialPreview = { source: samples.JSON, result: detectJson(samples.JSON) };
const jsonToken = /("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false|null)\b|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/g;

function highlightLine(line: string) {
  const pieces = [];
  let cursor = 0;
  for (const match of line.matchAll(jsonToken)) {
    const start = match.index;
    const [, string, colon, literal] = match;
    pieces.push(line.slice(cursor, start));
    pieces.push(<span key={start} className={string ? (colon ? "t-k" : "t-s") : literal ? "t-l" : "t-n"}>{string ?? match[0]}</span>);
    if (colon) pieces.push(colon);
    cursor = start + match[0].length;
  }
  pieces.push(line.slice(cursor));
  return pieces;
}

export function PasteWorkbench() {
  const [source, setSource] = useState(samples.JSON);
  const [preview, setPreview] = useState<{ source: string; result: Detection | null }>(initialPreview);
  const [copy, setCopy] = useState<"idle" | "copied" | "failed">("idle");
  const input = useRef<HTMLTextAreaElement>(null);
  const activeSource = useRef(source);
  const result = preview.source === source ? preview.result : null;
  const tool = result && tools.find(({ slug }) => slug === result.slug);
  const output = result?.output.split("\n") ?? [];
  const tooLarge = source.length > previewLimit;

  useEffect(() => {
    if (!source.trim() || source.length > previewLimit || source === samples.JSON) return;
    let active = true;
    const timer = window.setTimeout(() => {
      void detectInput(source).then(
        (result) => { if (active) setPreview({ source, result }); },
        () => { if (active) setPreview({ source, result: null }); },
      );
    }, 120);
    return () => { active = false; window.clearTimeout(timer); };
  }, [source]);

  function update(next: string) {
    if (next === activeSource.current) return;
    activeSource.current = next;
    setSource(next);
    setPreview(next === samples.JSON ? initialPreview : { source: "", result: null });
    setCopy("idle");
  }

  async function copyOutput() {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.output);
      if (source === activeSource.current) setCopy("copied");
    } catch {
      if (source === activeSource.current) setCopy("failed");
    }
  }

  return (
    <>
      <section className={result ? "bench has scan" : "bench"} id="bench" aria-label="Paste and detect"
        style={result ? { "--hc": `var(${result.color})` } as CSSProperties : undefined}>
        {["tl", "tr", "bl", "br"].map((position) => <span className={`corner ${position}`} key={position} aria-hidden="true" />)}
        <div className="bench-in">
          <div className="bar">
            <div className={result ? "token" : "token idle"} role="status">
              <code>{result?.name ?? (tooLarge ? "Preview limit reached" : !source.trim() ? "Waiting for input" : preview.source === source ? "Preview unavailable" : "Detecting…")}</code>
              {result?.details && <small>{result.details}</small>}
            </div>
            <div className="actions">
              <button className="btn" type="button" onClick={() => { update(""); input.current?.focus(); }}>Clear</button>
              <button className="btn" type="button" disabled={!result} onClick={() => void copyOutput()}>
                {copy === "copied" ? "Copied" : copy === "failed" ? "Copy failed" : "Copy result"}
              </button>
              {tool && <Link className="btn primary" href={`/tools/${tool.slug}`}>Open {tool.name}</Link>}
            </div>
          </div>
          <div className="panes">
            <div className="pane">
              <div className="pane-h"><label htmlFor="detect-input">Your input</label><span>{source ? `${source.length.toLocaleString("en-US")} chars` : ""}</span></div>
              <textarea id="detect-input" ref={input} value={source} onChange={(event) => update(event.target.value)}
                spellCheck={false} autoCapitalize="off" autoComplete="off"
                placeholder="Paste JSON, a JWT, a URL, SQL, cron, cURL, Base64…" />
            </div>
            <div className="pane">
              <div className="pane-h"><span id="detect-result">Result</span></div>
              <div className="out" tabIndex={0} role="region" aria-labelledby="detect-result">
                {result ? <>
                  {output.slice(0, 1000).map((line, index) => <span className="l" key={index}>{result.json ? highlightLine(line) : line}</span>)}
                  {output.length > 1000 && <span className="msg">Showing the first 1,000 lines. Copy result for the full output.</span>}
                </> : <span className="msg">{tooLarge ? "Use the tool directory for inputs over 65,536 characters." : "The result appears here as you type."}</span>}
              </div>
              <span className="scanline" key={result?.name} aria-hidden="true" />
            </div>
          </div>
        </div>
      </section>
      <div className="samples">
        <span>Try a sample</span>
        {Object.entries(samples).map(([label, sample]) => <button key={label} type="button" onClick={() => update(sample)}>{label}</button>)}
      </div>
    </>
  );
}
