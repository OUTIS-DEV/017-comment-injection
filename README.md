# CompileFox — Comment Injection

Tidewell Broadband runs a small support desk: a React page backed by an Express API where agents read customer tickets and reply. Customer replies arrive through an email gateway, and comments support a little markdown: `**bold**`, `` `code` `` and line breaks. This morning an agent opened a ticket, did nothing unusual, and their display name changed. Find out how, and fix it.

This project is intentionally broken. Everything runs on your machine: no database, no external services. The "attack" in this project only calls the demo's own local `PATCH /api/me` endpoint.

## Requirements

- Node.js 20+ (22 recommended)
- npm

## Start locally

From this project root:

```bash
npm ci
cp .env.example .env
npm run api        # terminal 1: helpdesk API on 127.0.0.1:3017
npm run dev        # terminal 2: support desk on http://localhost:5173
```

You are signed in as Sam Okafor, a local demo agent. Open the inbox, then ticket **T-1042**, with your browser's developer tools open on the **Network** tab, and watch the API terminal. Reload the page and look at the name in the header. Restart the API to reset all data.

## Incident

Message from Sam Okafor, support agent:

> Weird one. I opened T-1042 (Dana Price, connection drops), read it, then answered Mei Lin on another ticket. Mei wrote back asking who "Tidewell Support ✓" is, because that's the name my reply went out under. The header shows it too now. I haven't touched my settings. Was my account hacked?

The API log from the moment Sam opened the ticket:

```text
08:14:03.000 [http] GET /api/me 200 from /tickets/T-1042
08:14:03.000 [http] GET /api/tickets/T-1042 200 from /tickets/T-1042
08:14:03.000 [agent] a_0003 display name changed "Sam Okafor" -> "Tidewell Support ✓"
08:14:03.000 [http] PATCH /api/me 200 (38 bytes) from /tickets/T-1042
```

## API

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/api/me` | the signed-in agent: `{ agent: { id, displayName, team } }` |
| PATCH | `/api/me` | `{ "displayName" }`, 2 to 60 characters. Used by the settings page (not part of this project) |
| GET | `/api/tickets` | ticket summaries, most recently updated first |
| GET | `/api/tickets/:id` | one ticket with all its comments |
| POST | `/api/tickets/:id/comments` | `{ "body" }`, a reply from the signed-in agent, posted under their display name |
| POST | `/api/inbound/email` | `{ "ticketId", "from", "body" }`, used by the email gateway for every customer reply |

Comments are **stored exactly as they were written**, and other tools read them through this API, so keep that contract. Comment bodies are plain text with three kinds of formatting: `**bold**`, `` `code` `` and line breaks. Every error response is JSON: `{ "code": "...", "message": "..." }`.

To send yourself a customer reply while the API is running:

```bash
curl -s -X POST http://127.0.0.1:3017/api/inbound/email \
  -H 'content-type: application/json' \
  -d '{"ticketId":"T-1043","from":"Tom Barrett","body":"Is <b>this</b> **normal**?"}'
```

## Tests

```bash
npm test
```

The tests start the real API on a free port and open tickets in a simulated browser (jsdom). jsdom never downloads images, so the tests fire the `load` and `error` events a real browser would fire; anything the page would run in a browser then runs in the test too. Most tests pass on the starter. Three page tests are expected to fail until the bug is fixed.

`npm run typecheck` checks the TypeScript.

## Project map

- `server/app.ts` — request log (with the page that sent each request), body parser, routes, JSON errors
- `server/routes/me.ts` — the signed-in agent and display name changes
- `server/routes/tickets.ts`, `server/routes/inbound.ts` — tickets, agent replies and customer emails
- `server/store.ts`, `server/seed.ts` — in-memory data, reset on every start
- `shared/` — types and limits shared by the API and the page
- `src/api/client.ts` — the page's API calls
- `src/lib/formatComment.ts` — comment formatting
- `src/components/` — the thread, comment bodies, reply form and header
- `src/pages/` — the inbox and ticket pages
- `tests/` — API and page contracts, and test helpers

## Hints

1. Which request did Sam not make, and which page sent it? What is in the last comment of T-1042 when you read it straight from the API?
2. Inspect that comment in the Elements panel. Is all of it text?
3. Storing what the customer wrote is fine. Look at the moment the text becomes part of the page, and keep `**bold**` working when you change it.
