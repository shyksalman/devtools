"use client";

import { useState } from "react";
import type { WebhookEvent, WebhookInbox } from "@/lib/workbench/webhook-types";

const button = "rounded-lg border border-line px-3 py-2 text-sm hover:border-accent focus-visible:outline-accent disabled:opacity-50";

async function readResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const body: { error?: string } = await response.json().catch(() => ({}));
    throw new Error(body.error ?? "The request failed. Try again.");
  }
  return response.json() as Promise<T>;
}

export function WebhookInspector() {
  const [inbox, setInbox] = useState<(WebhookInbox & { url: string }) | null>(null);
  const [events, setEvents] = useState<WebhookEvent[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ text: string; error?: boolean } | null>(null);

  async function run(task: () => Promise<void>) {
    setBusy(true);
    setMessage(null);
    try {
      await task();
    } catch (error) {
      setMessage({ text: error instanceof Error ? error.message : "The request failed.", error: true });
    } finally {
      setBusy(false);
    }
  }

  async function create() {
    const data = await readResponse<WebhookInbox>(await fetch("/api/webhooks", {
      method: "POST", headers: { "x-devtoolbox-inbox": "create" },
    }));
    setInbox({ ...data, url: window.location.origin + "/api/webhooks/" + data.id + "/receive" });
    setEvents([]);
    setMessage({ text: "Inbox created." });
  }

  async function readEvents(current: WebhookInbox, method = "GET") {
    const response = await fetch("/api/webhooks/" + current.id + "/events", {
      method, cache: "no-store", headers: { Authorization: "Bearer " + current.readToken },
    });
    if (response.status === 404) {
      setInbox(null);
      setEvents([]);
    }
    return readResponse<{ events: WebhookEvent[] }>(response);
  }

  async function refresh(current: WebhookInbox) {
    const data = await readEvents(current);
    setEvents(data.events);
    setMessage({ text: "Inbox refreshed." });
  }

  async function sendSample(current: WebhookInbox & { url: string }) {
    await readResponse(await fetch(current.url, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ event: "demo.created", test: true }),
    }));
    await refresh(current);
    setMessage({ text: "Sample event received." });
  }

  async function copy(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setMessage({ text: "Callback URL copied." });
    } catch {
      setMessage({ text: "Clipboard access was blocked. Select and copy the URL manually.", error: true });
    }
  }

  return (
    <section aria-label="Webhook inbox" className="rounded-2xl border border-line bg-panel/60 p-5">
      {!inbox ? (
        <button type="button" onClick={() => void run(create)} disabled={busy} className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-canvas focus-visible:outline-white disabled:opacity-50">Create inbox</button>
      ) : (
        <>
          <label htmlFor="callback-url" className="text-sm font-medium">Callback URL</label>
          <input id="callback-url" value={inbox.url} readOnly onFocus={(event) => event.target.select()} className="my-2 block w-full rounded-lg border border-line bg-canvas p-3 font-mono text-sm" />
          <p className="mb-4 text-sm text-muted">Expires at {new Date(inbox.expiresAt).toLocaleTimeString()}. Anyone with the callback URL can send test events. Keep this tab open to retain read access.</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={button} disabled={busy} onClick={() => void copy(inbox.url)}>Copy URL</button>
            <button type="button" className={button} disabled={busy} onClick={() => void run(() => sendSample(inbox))}>Send sample</button>
            <button type="button" className={button} disabled={busy} onClick={() => void run(() => refresh(inbox))}>Refresh inbox</button>
            <button type="button" className={button} disabled={busy} onClick={() => void run(async () => {
              await readEvents(inbox, "DELETE");
              setInbox(null);
              setEvents([]);
              setMessage({ text: "Inbox deleted." });
            })}>Delete inbox</button>
          </div>
          <h2 className="mt-5 text-sm font-semibold">Received requests</h2>
          {!events.length && <p className="mt-2 text-sm text-muted">Send a sample or refresh after your test sender calls the URL.</p>}
          <ul className="mt-2 space-y-2">
            {events.map((event) => (
              <li key={event.id} className="rounded-lg border border-line bg-canvas">
                <details className="p-3">
                  <summary className="cursor-pointer text-sm"> {event.method} · {new Date(event.receivedAt).toLocaleTimeString()}</summary>
                  <h3 className="mt-3 text-xs font-semibold">Selected headers</h3>
                  <pre className="mt-1 max-h-32 overflow-auto whitespace-pre-wrap break-all text-xs">{JSON.stringify(event.headers, null, 2)}</pre>
                  <h3 className="mt-3 text-xs font-semibold">Body</h3>
                  <pre className="mt-1 max-h-64 overflow-auto whitespace-pre-wrap break-all text-xs">{event.body || "Empty body"}</pre>
                </details>
              </li>
            ))}
          </ul>
        </>
      )}
      <p role="status" className="mt-3 text-sm text-muted">{busy ? "Working…" : message && !message.error ? message.text : ""}</p>
      {message?.error && <p role="alert" className="text-sm text-rose-200">{message.text}</p>}
    </section>
  );
}
