"use client";

import { useCallback, useContext, useMemo, useRef, useState } from "react";
import CodeMirror, { type ReactCodeMirrorRef } from "@uiw/react-codemirror";
import { EditorView } from "@codemirror/view";
import { json } from "@codemirror/lang-json";
import { oneDark } from "@codemirror/theme-one-dark";
import { Check, Copy, Download, FileJson, Minimize2, Sparkles, Trash2 } from "lucide-react";

import { SiteTheme } from "@/components/site-shell";
import { correctJsonCommas } from "@/lib/correct-json";

const editorExtensions = [
  json(),
  EditorView.theme({
    ".cm-scroller": { overflow: "auto", scrollbarGutter: "stable" },
  }),
];
const inputExtensions = [...editorExtensions, EditorView.contentAttributes.of({ "aria-label": "JSON input" })];
const outputExtensions = [...editorExtensions, EditorView.contentAttributes.of({ "aria-label": "Formatted JSON output" })];

function scrollToEnd(editor: ReactCodeMirrorRef | null) {
  const view = editor?.view;
  if (view) {
    view.dispatch({ effects: EditorView.scrollIntoView(view.state.doc.length, { y: "end" }) });
  }
}

const sample = `{
  "name": "ToolsRivet",
  "description": "Simple tools for developers",
  "version": 1,
  "features": ["format", "validate", "minify"],
  "privacy": {
    "browserOnly": true,
    "accountRequired": false
  },
  "active": true
}`;

type Result = { text: string; valid: boolean; message: string };

export function JsonFormatter() {
  const editorTheme = useContext(SiteTheme) === "dark" ? oneDark : "light";
  const inputEditor = useRef<ReactCodeMirrorRef>(null);
  const outputEditor = useRef<ReactCodeMirrorRef>(null);
  const [input, setInput] = useState(sample);
  const [result, setResult] = useState<Result | null>(null);
  const [copied, setCopied] = useState(false);
  const output = result?.text ?? "";

  const validateAndFormat = useCallback((mode: "pretty" | "minify" | "correct") => {
    try {
      const corrected = mode === "correct" ? correctJsonCommas(input) : input;
      const parsed: unknown = JSON.parse(corrected);
      const formatted = mode === "minify" ? JSON.stringify(parsed) : JSON.stringify(parsed, null, 2);
      const message = corrected !== input
        ? "Trailing commas removed · Corrected JSON is in Output"
        : mode === "minify"
          ? "Valid JSON · Minified successfully"
          : "Valid JSON · Formatted successfully";
      setResult({ text: formatted, valid: true, message });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Invalid JSON";
      const guidance = mode === "correct"
        ? "Correct JSON only repairs trailing commas. "
        : correctJsonCommas(input) !== input ? "Try Correct JSON to remove trailing commas. " : "";
      setResult({ text: "", valid: false, message: guidance + message });
    }
  }, [input]);

  const copyOutput = useCallback(async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setResult((current) => current?.text === output
        ? { ...current, message: "Clipboard access was blocked. Select and copy the formatted output manually." }
        : current);
    }
  }, [output]);

  const downloadOutput = useCallback(() => {
    if (!output) return;
    const blob = new Blob([output], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "formatted.json";
    anchor.click();
    URL.revokeObjectURL(url);
  }, [output]);

  const inputLines = useMemo(() => input.split("\n").length, [input]);

  return (
    <div className="overflow-hidden workspace">
      <div className="workspace-toolbar flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
        <div className="flex items-center gap-2 text-sm font-medium"><FileJson size={17} className="text-accent" /> JSON workspace <span className="ml-1 rounded-md bg-canvas px-2 py-1 text-[10px] text-muted">JSON</span></div>
        <div className="flex flex-wrap items-center gap-2">
          <button onClick={() => { setInput(sample); setResult(null); }} className="rounded-lg border border-line px-3 py-2 text-xs text-muted transition hover:border-muted/60 hover:text-ink">Load sample</button>
          <button onClick={() => { setInput(""); setResult(null); }} className="flex items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-xs text-muted transition hover:border-danger/40 hover:text-danger"><Trash2 size={13} /> Clear</button>
        </div>
      </div>
      <div className="flex flex-col gap-3 border-b border-line bg-panel/80 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div role="status" className="min-h-5 min-w-0 break-words text-xs">{result ? <span className={result.valid ? "text-success" : "text-danger"}>{result.valid ? "✓ " : "⚠ "}{result.message}</span> : <span className="text-muted">Ready when you are. JSON is processed locally.</span>}</div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <button type="button" onClick={() => validateAndFormat("correct")} title="Remove trailing commas and format the result" className="flex flex-1 items-center justify-center whitespace-nowrap rounded-xl border border-line px-4 py-2.5 text-xs font-semibold text-ink transition hover:border-accent/50 hover:bg-accent/5 sm:flex-none">Correct JSON</button>
          <button type="button" onClick={() => validateAndFormat("minify")} className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-line px-4 py-2.5 text-xs font-semibold text-ink transition hover:border-accent/50 hover:bg-accent/5 sm:flex-none"><Minimize2 size={14} /> Minify</button>
          <button type="button" onClick={() => validateAndFormat("pretty")} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-xs font-semibold text-canvas transition hover:bg-accent-hover sm:flex-none"><Sparkles size={14} /> Format JSON</button>
        </div>
      </div>
      <div className="grid lg:grid-cols-2">
        <section className="min-w-0 border-b border-line lg:border-b-0 lg:border-r">
          <div className="flex h-11 items-center justify-between border-b border-line px-4"><span className="text-xs font-medium text-muted">INPUT</span><div className="flex items-center gap-3">
            <span className="text-[11px] text-muted">{input.length.toLocaleString()} chars · {inputLines} lines</span>
            <button type="button" onClick={() => scrollToEnd(inputEditor.current)} aria-label="Scroll to end of input" className="text-xs text-muted hover:text-ink">End</button>
          </div></div>
          <div className="h-[min(430px,55vh)] overflow-hidden">
            <CodeMirror ref={inputEditor} className="h-full" value={input} height="100%" theme={editorTheme} extensions={inputExtensions} onChange={(value) => { setInput(value); setResult(null); }} basicSetup={{ lineNumbers: true, foldGutter: true, highlightActiveLine: true, bracketMatching: true }} />
          </div>
        </section>
        <section className="min-w-0">
          <div className="flex h-11 items-center justify-between border-b border-line px-4"><span className="text-xs font-medium text-muted">OUTPUT</span><div className="flex items-center gap-2"><button type="button" disabled={!output} onClick={() => scrollToEnd(outputEditor.current)} aria-label="Scroll to end of output" className="text-xs text-muted hover:text-ink disabled:opacity-30">End</button><button disabled={!output} onClick={copyOutput} className="flex items-center gap-1.5 text-xs text-muted transition hover:text-ink disabled:cursor-not-allowed disabled:opacity-30">{copied ? <Check size={13} className="text-success" /> : <Copy size={13} />}{copied ? "Copied" : "Copy"}</button><button disabled={!output} onClick={downloadOutput} className="flex items-center gap-1.5 text-xs text-muted transition hover:text-ink disabled:cursor-not-allowed disabled:opacity-30"><Download size={13} /> Download</button></div></div>
          <div className="h-[min(430px,55vh)] overflow-hidden bg-editor">
            {output ? <CodeMirror ref={outputEditor} className="h-full" value={output} height="100%" theme={editorTheme} extensions={outputExtensions} editable={false} readOnly basicSetup={{ lineNumbers: true, foldGutter: true, highlightActiveLine: false }} /> : <div className="flex h-full flex-col items-center justify-center px-8 text-center"><div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-line bg-panel text-muted"><Sparkles size={20} /></div><p className="text-sm font-medium text-ink">Your formatted JSON appears here</p><p className="mt-2 max-w-xs text-xs leading-5 text-muted">Paste or edit JSON in the input editor, then choose Format JSON or Minify.</p></div>}
          </div>
        </section>
      </div>
    </div>
  );
}
