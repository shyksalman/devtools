import { randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
import type { WebhookEvent, WebhookInbox } from "./webhook-types";

const lifetime = 30 * 60 * 1000;
const bodyLimit = 64 * 1024;
const inboxLimit = 128;
const inboxEventLimit = 20;
const captureLimit = 240;
const safeHeaders = ["content-type", "content-length", "user-agent"];
type StoredInbox = {
  readToken: string;
  expiresAt: number;
  timer: NodeJS.Timeout;
  events: WebhookEvent[];
  attempts: number;
  reading: number;
};

const inboxes = new Map<string, StoredInbox>();
let creationWindow = { until: 0, count: 0 };

const response = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });

function removeInbox(id: string, inbox: StoredInbox) {
  clearTimeout(inbox.timer);
  inboxes.delete(id);
}

function liveInbox(id: string) {
  const inbox = inboxes.get(id);
  if (inbox && inbox.expiresAt <= Date.now()) {
    removeInbox(id, inbox);
    return undefined;
  }
  return inbox;
}

function createInbox(request: Request) {
  if (request.headers.get("x-devtoolbox-inbox") !== "create") return response({ error: "Open the inspector to create an inbox." }, 400);
  const now = Date.now();
  if (now >= creationWindow.until) creationWindow = { until: now + 60_000, count: 0 };
  if (inboxes.size >= inboxLimit || creationWindow.count >= 30) return response({ error: "The inbox service is at capacity. Try again shortly." }, 429);
  creationWindow.count++;
  const id = randomBytes(24).toString("hex");
  const readToken = randomBytes(32).toString("hex");
  const expiresAt = now + lifetime;
  const timer = setTimeout(() => inboxes.delete(id), lifetime);
  timer.unref();
  inboxes.set(id, { readToken, expiresAt, timer, events: [], attempts: 0, reading: 0 });
  return response({ id, readToken, expiresAt } satisfies WebhookInbox, 201);
}

function canRead(request: Request, inbox: StoredInbox) {
  const authorization = request.headers.get("authorization") ?? "";
  if (!/^Bearer [a-f0-9]{64}$/.test(authorization)) return false;
  return timingSafeEqual(Buffer.from(authorization.slice(7), "hex"), Buffer.from(inbox.readToken, "hex"));
}

async function readBody(request: Request) {
  if (Number(request.headers.get("content-length")) > bodyLimit) return { status: 413, error: "Send a body up to 64 KiB." } as const;
  if (!request.body) return { body: "" } as const;
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let bytes = 0;
  let body = "";
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    void reader.cancel().catch(() => {});
  }, 5_000);
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (timedOut) return { status: 408, error: "The request body took too long to arrive." } as const;
      if (done) return { body: body + decoder.decode() } as const;
      bytes += value.byteLength;
      if (bytes > bodyLimit) {
        void reader.cancel().catch(() => {});
        return { status: 413, error: "Send a body up to 64 KiB." } as const;
      }
      body += decoder.decode(value, { stream: true });
    }
  } catch {
    return { status: 400, error: "Could not read the request body." } as const;
  } finally {
    clearTimeout(timer);
    reader.releaseLock();
  }
}

export async function handleWebhook(request: Request, path: string[] = []) {
  if (!path.length && request.method === "POST") return createInbox(request);
  const [id, action] = path;
  const inbox = id && liveInbox(id);
  if (!inbox || path.length !== 2) return response({ error: "Inbox missing or expired." }, 404);
  if (action === "events") {
    if (!canRead(request, inbox)) return response({ error: "Inbox missing or expired." }, 404);
    if (request.method === "GET") return response({ events: inbox.events });
    if (request.method === "DELETE") {
      removeInbox(id, inbox);
      return response({ deleted: true });
    }
    return response({ error: "Method unsupported." }, 405);
  }
  if (action !== "receive") return response({ error: "Inbox missing or expired." }, 404);
  if (inbox.attempts >= captureLimit || inbox.reading >= 4) return response({ error: "Inbox request limit reached." }, 429);
  inbox.attempts++;
  inbox.reading++;
  try {
    const result = await readBody(request);
    if ("error" in result) return response({ error: result.error }, result.status);
    if (liveInbox(id) !== inbox) return response({ error: "Inbox missing or expired." }, 404);
    const headers = Object.fromEntries(safeHeaders.flatMap((name) => {
      const value = request.headers.get(name);
      return value ? [[name, value.slice(0, 512)]] : [];
    }));
    inbox.events.unshift({ id: randomUUID(), method: request.method, receivedAt: Date.now(), headers, body: result.body });
    if (inbox.events.length > inboxEventLimit) inbox.events.pop();
    return response({ received: true }, 202);
  } finally {
    inbox.reading--;
  }
}
