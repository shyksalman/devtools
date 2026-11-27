"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import type { ToolContent } from "@/lib/workbench/content";
import { base64, decodeJwt, generateUuids, jsonToTypeScript, urlEncode, validateJson } from "@/lib/workbench/transforms";
import { formatHtml, minifyCss, previewCron, yamlToJson } from "@/lib/workbench/converters";
import { curlToPython } from "@/lib/workbench/curl";
import { formatSql } from "@/lib/workbench/sql";

const control = "rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-white focus:border-accent focus:outline-none";
const secondary = "rounded-lg border border-line px-3 py-2 text-sm text-slate-200 hover:border-accent focus-visible:outline-accent disabled:opacity-40";
const editor = "block w-full resize-y overflow-auto rounded-xl border border-line bg-canvas p-3 font-mono text-sm leading-6 focus:border-accent focus:outline-none";
type Outcome = { text: string } | { error: string };

export function ToolWorkbench({ slug, content }: { slug: string; content: ToolContent }) {
  const [input, setInput] = useState(slug === "uuid-generator" ? "1" : "");
  const [direction, setDirection] = useState("Encode");
  const [variant, setVariant] = useState(false);
  const [pattern, setPattern] = useState("");
  const [flags, setFlags] = useState("g");
  const [timezone, setTimezone] = useState("UTC");
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const version = useRef(0);
  const cancelRegex = useRef<(() => void) | null>(null);
  const inputArea = useRef<HTMLTextAreaElement>(null);
  const outputArea = useRef<HTMLTextAreaElement>(null);
  const isEncoding = slug === "base64" || slug === "url-encoder";
  const isRegex = slug === "regex-tester";
  const isCron = slug === "cron-generator";
  const isUuid = slug === "uuid-generator";
  const output = outcome && "text" in outcome ? outcome.text : null;

  useEffect(() => () => {
    version.current++;
    cancelRegex.current?.();
  }, []);

  function invalidate() {
    version.current++;
    cancelRegex.current?.();
    setOutcome(null);
    setBusy(false);
    setNotice("");
  }

  function changeInput(value: string) {
    invalidate();
    setInput(value);
  }

  function loadExample() {
    changeInput(content.sample);
    if (isRegex) {
      setPattern("Order #(?<id>\\d+)");
      setFlags("g");
    }
    if (isEncoding) {
      setDirection("Encode");
      setVariant(false);
    }
    if (isCron) setTimezone("UTC");
  }

  function testRegex() {
    return new Promise<string>((resolve, reject) => {
      const worker = new Worker(new URL("../lib/workbench/regex.worker.ts", import.meta.url));
      const finish = () => {
        window.clearTimeout(timeout);
        worker.terminate();
        cancelRegex.current = null;
      };
      // Each run has one worker and a hard deadline, with no automatic retry.
      const timeout = window.setTimeout(() => {
        finish();
        reject(new Error("The pattern took too long. Simplify it or test a shorter input."));
      }, 1500);
      cancelRegex.current = () => {
        finish();
        reject(new Error("Test cancelled."));
      };
      worker.onmessage = ({ data }: MessageEvent<Outcome>) => {
        finish();
        if ("error" in data) reject(new Error(data.error));
        else resolve(data.text);
      };
      worker.onerror = () => {
        finish();
        reject(new Error("The regex worker could not run. Reload the page and try again."));
      };
      worker.postMessage({ input, pattern, flags });
    });
  }

  async function run(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const submission = ++version.current;
    setOutcome(null);
    setNotice("");
    setBusy(true);
    try {
      if (input.length > 1_000_000) throw new Error("Use up to 1,000,000 characters per run.");
      if (isRegex && (!pattern || pattern.length > 2000)) throw new Error("Enter a pattern from 1 to 2,000 characters.");
      let text: string;
      switch (slug) {
        case "json-validator": text = validateJson(input); break;
        case "jwt-decoder": text = decodeJwt(input); break;
        case "base64": text = base64(input, direction, variant); break;
        case "url-encoder": text = urlEncode(input, direction, variant); break;
        case "uuid-generator": text = generateUuids(input); break;
        case "regex-tester": text = await testRegex(); break;
        case "cron-generator": text = await previewCron(input, timezone); break;
        case "curl-to-python": text = curlToPython(input); break;
        case "json-to-typescript": text = jsonToTypeScript(input); break;
        case "yaml-to-json": text = await yamlToJson(input); break;
        case "sql-formatter": text = formatSql(input); break;
        case "html-formatter": text = await formatHtml(input); break;
        case "css-minifier": text = await minifyCss(input); break;
        default: throw new Error("This tool is unavailable.");
      }
      if (submission === version.current) setOutcome({ text });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not process this input.";
      if (submission === version.current) setOutcome({ error: message });
    } finally {
      if (submission === version.current) setBusy(false);
    }
  }

  async function copy() {
    if (output === null) return;
    const current = version.current;
    try {
      await navigator.clipboard.writeText(output);
      if (current === version.current) setNotice("Copied to clipboard.");
    } catch {
      if (current === version.current) setNotice("Clipboard access was blocked. Select and copy the output manually.");
    }
  }

  function download() {
    if (output === null) return;
    const url = URL.createObjectURL(new Blob([output], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = slug + "." + (content.extension ?? "txt");
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <form onSubmit={run} className="min-w-0 rounded-2xl border border-line bg-panel/60 p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap gap-2">
        <button type="button" onClick={loadExample} className={secondary}>Load example</button>
        <button type="button" onClick={() => { changeInput(""); if (isRegex) setPattern(""); }} className={secondary}>Clear</button>
        <button type="submit" disabled={busy} className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-canvas hover:bg-[#9ab1ff] focus-visible:outline-white disabled:opacity-50">
          {busy ? "Processing…" : content.action}
        </button>
      </div>
      {isEncoding && (
        <div className="mb-4 flex flex-wrap gap-3">
          <label className="grid gap-1 text-sm text-muted">Operation
            <select className={control} value={direction} onChange={(event) => { invalidate(); setDirection(event.target.value); }}><option>Encode</option><option>Decode</option></select>
          </label>
          <label className="grid gap-1 text-sm text-muted">Format
            <select className={control} value={String(variant)} onChange={(event) => { invalidate(); setVariant(event.target.value === "true"); }}>
              <option value="false">{slug === "base64" ? "Standard Base64" : "URL component"}</option>
              <option value="true">{slug === "base64" ? "Base64URL" : "Form field"}</option>
            </select>
          </label>
        </div>
      )}
      {isRegex && (
        <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_8rem]">
          <label className="grid min-w-0 gap-1 text-sm text-muted">Pattern
            <input className={control} spellCheck={false} value={pattern} onChange={(event) => { invalidate(); setPattern(event.target.value); }} />
          </label>
          <label className="grid gap-1 text-sm text-muted">Flags
            <input className={control} spellCheck={false} value={flags} onChange={(event) => { invalidate(); setFlags(event.target.value); }} />
          </label>
        </div>
      )}
      {isCron && (
        <div className="mb-4 flex flex-wrap items-end gap-3">
          <label className="grid gap-1 text-sm text-muted">Preset
            <select className={control} value={["*/15 * * * *", "0 * * * *", "0 9 * * MON-FRI", "0 0 * * *"].includes(input) ? input : ""} onChange={(event) => changeInput(event.target.value)}>
              <option value="">Custom</option><option value="*/15 * * * *">Every 15 minutes</option><option value="0 * * * *">Hourly</option>
              <option value="0 9 * * MON-FRI">Weekdays at 9 AM</option><option value="0 0 * * *">Daily at midnight</option>
            </select>
          </label>
          <label className="grid gap-1 text-sm text-muted">Time zone
            <input className={control} placeholder="America/New_York" value={timezone} onChange={(event) => { invalidate(); setTimezone(event.target.value); }} />
          </label>
        </div>
      )}
      <p role="status" className="mb-3 min-h-5 break-words text-sm text-muted">{notice || (output !== null ? "Done." : "")}</p>
      {outcome && "error" in outcome && <p role="alert" className="mb-4 whitespace-pre-wrap break-words rounded-xl border border-rose-400/30 p-3 text-sm text-rose-200">{outcome.error}</p>}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0">
          <div className="mb-2 flex min-h-9 items-center justify-between gap-2">
            <label htmlFor="tool-input" className="text-sm font-medium">{content.inputLabel}</label>
            {!isCron && !isUuid && <button type="button" className={secondary} aria-label="Scroll input to end" onClick={() => { if (inputArea.current) inputArea.current.scrollTop = inputArea.current.scrollHeight; }}>End</button>}
          </div>
          {isUuid || isCron ? (
            <input id="tool-input" type={isUuid ? "number" : "text"} min={isUuid ? 1 : undefined} max={isUuid ? 100 : undefined}
              className={control + " w-full font-mono"} value={input} onChange={(event) => changeInput(event.target.value)} spellCheck={false} />
          ) : (
            <textarea ref={inputArea} id="tool-input" className={editor} rows={12} value={input}
              onChange={(event) => changeInput(event.target.value)} spellCheck={false} autoCapitalize="off" autoCorrect="off" />
          )}
        </div>
        <div className="min-w-0">
          <div className="mb-2 flex min-h-9 flex-wrap items-center justify-between gap-2">
            <label htmlFor="tool-output" className="text-sm font-medium">Output</label>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={secondary} disabled={output === null} aria-label="Scroll output to end" onClick={() => { if (outputArea.current) outputArea.current.scrollTop = outputArea.current.scrollHeight; }}>End</button>
              <button type="button" className={secondary} disabled={output === null} onClick={copy}>Copy</button>
              <button type="button" className={secondary} disabled={output === null} onClick={download}>Download</button>
            </div>
          </div>
          <textarea ref={outputArea} id="tool-output" className={editor} rows={12} readOnly spellCheck={false} value={output ?? ""} />
        </div>
      </div>
    </form>
  );
}
