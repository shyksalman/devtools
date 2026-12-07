"use client";

import { useState } from "react";

function copyWithSelection(text: string) {
  const previousFocus = document.activeElement;
  const field = document.createElement("textarea");
  field.value = text;
  field.readOnly = true;
  field.style.position = "fixed";
  field.style.opacity = "0";
  document.body.append(field);
  try {
    field.select();
    return document.execCommand("copy");
  } finally {
    field.remove();
    if (previousFocus instanceof HTMLElement) previousFocus.focus({ preventScroll: true });
  }
}

export function ToolShare({ url, name }: { url: string; name: string }) {
  const [status, setStatus] = useState("");
  const title = `${name} – ToolsRivet`;
  const escapedTitle = title.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setStatus("Copied");
      return;
    } catch {
      try {
        if (copyWithSelection(url)) {
          setStatus("Copied");
          return;
        }
      } catch { /* The canonical URL is also selectable in the citation box. */ }
    }
    setStatus("Copy manually from the citation box.");
  }

  async function share() {
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    await copyLink();
  }

  return (
    <section aria-label="Share this tool" className="mt-6 max-w-3xl text-sm">
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn" onClick={() => void copyLink()}>Copy link</button>
        <button type="button" className="btn" onClick={() => void share()}>Share</button>
      </div>
      <p className="min-h-6 leading-6 text-muted" role="status" aria-live="polite">{status}</p>
      <details className="info-panel p-3">
        <summary className="cursor-pointer font-medium">Cite or embed this tool</summary>
        <a className="mt-2 block break-all text-accent underline" href={url}>{url}</a>
        <textarea readOnly rows={3} aria-label="HTML citation link" onFocus={(event) => event.currentTarget.select()}
          className="mt-2 block w-full rounded-lg border border-line bg-canvas p-2 font-mono"
          value={`<a href="${url}">${escapedTitle}</a>`} />
      </details>
    </section>
  );
}
