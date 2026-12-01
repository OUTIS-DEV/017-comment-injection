// The support desk against the real API, in a simulated browser. Three tests
// fail on the starter until the bug is fixed.
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { App } from '../src/App';
import {
  currentAgentName,
  customerEmails,
  fireBrowserMediaEvents,
  routeFetchTo,
  settle,
  startApi,
  visit,
  type RunningApi,
} from './helpers';

let api: RunningApi;
let restoreFetch: () => void;
beforeEach(async () => {
  api = await startApi();
  restoreFetch = routeFetchTo(api.origin);
});
afterEach(async () => {
  restoreFetch();
  visit('/');
  await api.close();
});

/** Opens a ticket the way an agent does and lets the browser finish loading it. */
async function openTicket(id: string, subject: string) {
  visit(`/tickets/${id}`);
  render(<App />);
  await screen.findByRole('heading', { name: subject, level: 1 });
  await screen.findByTestId('agent-name');
  fireBrowserMediaEvents();
  await settle();
}

function commentById(id: string): HTMLElement {
  const element = document.querySelector<HTMLElement>(`[data-comment-id="${id}"] .comment-body`);
  if (!element) throw new Error(`comment ${id} is not on the page`);
  return element;
}

describe('support desk', () => {
  it('lists the tickets and opens one', async () => {
    visit('/');
    render(<App />);
    await userEvent.click(await screen.findByRole('link', { name: 'Engineer visit rescheduled twice' }));

    expect(await screen.findByRole('heading', { name: 'Engineer visit rescheduled twice', level: 1 })).toBeInTheDocument();
    expect(window.location.pathname).toBe('/tickets/T-1040');
  });

  it('shows **bold**, `code` and line breaks in comments', async () => {
    await openTicket('T-1042', 'Connection drops every evening');

    expect(within(commentById('c_0005')).getByText('every evening').tagName).toBe('STRONG');
    const instructions = commentById('c_0006');
    expect(within(instructions).getByText('Status > DSL').tagName).toBe('CODE');
    expect(instructions.querySelectorAll('br')).toHaveLength(1);
  });

  it("sends a reply under the agent's name", async () => {
    await openTicket('T-1043', "Can't sign in to the router admin page");
    await userEvent.type(screen.getByLabelText('Reply to the customer'), 'Use the **admin** password on the back.');
    await userEvent.click(screen.getByRole('button', { name: 'Send reply' }));

    const reply = await screen.findByText('admin');
    expect(reply.tagName).toBe('STRONG');
    expect(reply.closest('li')).toHaveTextContent('Sam Okafor');
  });

  it("never changes the agent's display name just by opening a ticket", async () => {
    await openTicket('T-1042', 'Connection drops every evening');

    expect(api.logs.filter((line) => line.includes('PATCH /api/me'))).toEqual([]);
    expect(await currentAgentName(api)).toBe('Sam Okafor');
  });

  it('shows HTML that a customer typed as plain text', async () => {
    const typed = `Is this normal? <img src="x" onerror="document.title='changed'"> <b>Router</b> model 2`;
    const comment = await customerEmails(api, 'T-1043', typed, 'Tom Barrett');
    const title = document.title;
    await openTicket('T-1043', "Can't sign in to the router admin page");

    const body = commentById(comment.id);
    expect(body).toHaveTextContent(typed);
    expect(body.querySelector('img, b')).toBeNull();
    expect(document.title).toBe(title);
  });

  it('keeps bold working around text that looks like HTML', async () => {
    const comment = await customerEmails(api, 'T-1042', 'This is **<i>urgent</i>** now', 'Dana Price');
    await openTicket('T-1042', 'Connection drops every evening');

    const bold = within(commentById(comment.id)).getByText('<i>urgent</i>');
    expect(bold.tagName).toBe('STRONG');
    expect(commentById(comment.id).querySelector('i')).toBeNull();
  });
});
