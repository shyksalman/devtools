export type WebhookInbox = { id: string; readToken: string; expiresAt: number };
export type WebhookEvent = {
  id: string;
  method: string;
  receivedAt: number;
  headers: Record<string, string>;
  body: string;
};
