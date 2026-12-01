import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { createApp } from '../server/app';
import { createLogger } from '../server/logger';

export type RunningApi = {
  origin: string;
  logs: string[];
  close: () => Promise<void>;
};

/** Starts the real API on a free port with fresh seed data and a fixed clock. */
export async function startApi(): Promise<RunningApi> {
  const clock = Date.parse('2028-05-03T08:14:03.000Z');
  const logs: string[] = [];
  const app = createApp({ now: () => clock, log: createLogger(() => clock, (line) => logs.push(line)) });
  const server: Server = await new Promise((resolve) => {
    const listening = app.listen(0, '127.0.0.1', () => resolve(listening));
  });
  const { port } = server.address() as AddressInfo;
  return {
    origin: `http://127.0.0.1:${port}`,
    logs,
    close: () => new Promise((resolve, reject) => {
      if (!server.listening) return resolve();
      server.closeAllConnections();
      server.close((error) => (error ? reject(error) : resolve()));
    }),
  };
}

export async function apiJson(api: RunningApi, path: string, init?: { method?: string; body?: unknown }) {
  const response = await fetch(`${api.origin}${path}`, {
    method: init?.method ?? 'GET',
    headers: init?.body === undefined ? {} : { 'content-type': 'application/json' },
    body: init?.body === undefined ? undefined : JSON.stringify(init.body),
  });
  return { status: response.status, body: await response.json() };
}

/** A customer reply arriving through the email gateway, exactly as written. */
export async function customerEmails(api: RunningApi, ticketId: string, body: string, from = 'Dana Price') {
  const { status, body: answer } = await apiJson(api, '/api/inbound/email', { method: 'POST', body: { ticketId, from, body } });
  if (status !== 201) throw new Error(`inbound email failed: ${status} ${JSON.stringify(answer)}`);
  return answer.comment as { id: string; body: string };
}

export async function currentAgentName(api: RunningApi): Promise<string> {
  return (await apiJson(api, '/api/me')).body.agent.displayName;
}

/**
 * The page's scripts run in jsdom's own script realm (inline event handlers
 * included), which has no fetch of its own. A minimal stand-in for the browser.
 */
type PageRealm = { window: { fetch?: typeof fetch } };
function pageRealm(): PageRealm | undefined {
  return (globalThis as { jsdom?: PageRealm }).jsdom;
}

/**
 * Lets the page's relative fetch('/api/...') calls reach the test API, from
 * the app's code and from anything else running in the page, the way a
 * browser sends them: same origin, with the page as Referer.
 */
export function routeFetchTo(origin: string): () => void {
  const realFetch = globalThis.fetch;
  const routed = ((input: RequestInfo | URL, init?: RequestInit) => {
    if (typeof input === 'string' && input.startsWith('/')) {
      const headers = new Headers(init?.headers);
      headers.set('referer', `http://localhost:5173${window.location.pathname}`);
      return realFetch(`${origin}${input}`, { ...init, headers });
    }
    return realFetch(input, init);
  }) as typeof fetch;
  const realm = pageRealm();
  const previousPageFetch = realm?.window.fetch;
  globalThis.fetch = routed;
  if (realm) realm.window.fetch = routed;
  return () => {
    globalThis.fetch = realFetch;
    if (realm) realm.window.fetch = previousPageFetch;
  };
}

/**
 * jsdom never downloads images or other media. A real browser does as soon as
 * the markup is in the page, and fires load or error events when it is done.
 * This fires those events so the simulated page behaves like the real one.
 */
export function fireBrowserMediaEvents(root: ParentNode = document): void {
  root.querySelectorAll('img, video, audio, source, object, embed, input[type="image"]').forEach((element) => {
    element.dispatchEvent(new Event('error'));
  });
  root.querySelectorAll('svg, iframe, style, link').forEach((element) => {
    element.dispatchEvent(new Event('load'));
  });
}

/** Gives requests started by the page time to reach the API and finish. */
export function settle(ms = 250): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Puts the browser on a page of the desk before the app renders. */
export function visit(path: string): void {
  window.history.replaceState(null, '', path);
}
