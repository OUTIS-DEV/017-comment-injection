// API contract for the helpdesk. These pass on the starter; keep them passing.
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { apiJson, currentAgentName, customerEmails, startApi, type RunningApi } from './helpers';

let api: RunningApi;
beforeEach(async () => { api = await startApi(); });
afterEach(async () => { await api.close(); });

describe('helpdesk API', () => {
  it('lists tickets, most recently updated first', async () => {
    const { status, body } = await apiJson(api, '/api/tickets');

    expect(status).toBe(200);
    expect(body.tickets.map((ticket: { id: string }) => ticket.id)).toEqual(['T-1042', 'T-1043', 'T-1040', 'T-1041']);
    expect(body.tickets[0]).toMatchObject({ subject: 'Connection drops every evening', customer: 'Dana Price', status: 'open', commentCount: 3 });
  });

  it('stores comments exactly as they were written (keep this)', async () => {
    const written = 'Is <b>this</b> normal? Speeds are 2 < 5 & **falling**.\nThanks';
    const comment = await customerEmails(api, 'T-1043', written, 'Tom Barrett');
    const { body } = await apiJson(api, '/api/tickets/T-1043');

    expect(comment.body).toBe(written);
    expect(body.ticket.comments.at(-1)).toMatchObject({ id: comment.id, body: written, author: { kind: 'customer', name: 'Tom Barrett' } });
    expect(api.logs).toContain(`08:14:03.000 [inbound] T-1043 comment ${comment.id} from Tom Barrett (${written.length} chars)`);
  });

  it("posts agent replies under the agent's display name", async () => {
    const { status, body } = await apiJson(api, '/api/tickets/T-1042/comments', { method: 'POST', body: { body: 'Booking an engineer.' } });

    expect(status).toBe(201);
    expect(body.comment).toMatchObject({ author: { kind: 'agent', name: 'Sam Okafor' }, body: 'Booking an engineer.' });
  });

  it('lets the agent change their display name from the settings page, within limits', async () => {
    expect((await apiJson(api, '/api/me', { method: 'PATCH', body: { displayName: 'x' } })).status).toBe(400);
    expect(await currentAgentName(api)).toBe('Sam Okafor');

    const { status, body } = await apiJson(api, '/api/me', { method: 'PATCH', body: { displayName: 'Sam O.' } });
    expect(status).toBe(200);
    expect(body.agent.displayName).toBe('Sam O.');
    expect(api.logs).toContain('08:14:03.000 [agent] a_0003 display name changed "Sam Okafor" -> "Sam O."');
  });

  it('refuses empty comments and unknown tickets', async () => {
    expect((await apiJson(api, '/api/tickets/T-1042/comments', { method: 'POST', body: { body: '   ' } })).status).toBe(400);
    expect((await apiJson(api, '/api/tickets/T-9999')).body.code).toBe('ticket_not_found');
    expect((await apiJson(api, '/api/inbound/email', { method: 'POST', body: { ticketId: 'T-9999', from: 'X', body: 'hi' } })).status).toBe(404);
  });
});
