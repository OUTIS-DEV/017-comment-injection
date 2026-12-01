import type { Agent, TicketComment, TicketStatus } from '../shared/types.js';

/** The signed-in agent in this local demo. */
export const SEED_AGENT: Agent = { id: 'a_0003', displayName: 'Sam Okafor', team: 'Broadband support' };

export type SeedTicket = {
  id: string;
  subject: string;
  customer: string;
  status: TicketStatus;
  comments: Omit<TicketComment, 'ticketId'>[];
};

const customer = (name: string) => ({ kind: 'customer' as const, name });
const agent = (name: string) => ({ kind: 'agent' as const, name });

/**
 * Deterministic tickets. Comment bodies are stored exactly as they arrived from
 * the email gateway or the desk.
 */
export const SEED_TICKETS: SeedTicket[] = [
  {
    id: 'T-1040',
    subject: 'Engineer visit rescheduled twice',
    customer: 'Owen Hughes',
    status: 'pending',
    comments: [
      {
        id: 'c_0001',
        author: customer('Owen Hughes'),
        body: 'The engineer visit has moved **again**, now to Friday.\nI took Wednesday off for it.',
        createdAt: '2028-05-02T09:12:00.000Z',
      },
      {
        id: 'c_0002',
        author: agent('Priya Natarajan'),
        body: 'Sorry about that, Owen. Friday 8am to 1pm is confirmed and I have added a note for the engineer.',
        createdAt: '2028-05-02T09:40:00.000Z',
      },
    ],
  },
  {
    id: 'T-1041',
    subject: 'Two direct debits this month',
    customer: 'Mei Lin',
    status: 'solved',
    comments: [
      {
        id: 'c_0003',
        author: customer('Mei Lin'),
        body: 'I was charged twice on the 1st: two payments of £32.50.',
        createdAt: '2028-05-01T16:05:00.000Z',
      },
      {
        id: 'c_0004',
        author: agent('Sam Okafor'),
        body: 'The second payment was a duplicate and has been refunded. It shows as **pending** for up to 3 working days.',
        createdAt: '2028-05-01T16:31:00.000Z',
      },
    ],
  },
  {
    id: 'T-1042',
    subject: 'Connection drops every evening',
    customer: 'Dana Price',
    status: 'open',
    comments: [
      {
        id: 'c_0005',
        author: customer('Dana Price'),
        body: 'My broadband drops **every evening** around 7pm and comes back after about ten minutes.',
        createdAt: '2028-05-03T07:58:00.000Z',
      },
      {
        id: 'c_0006',
        author: agent('Sam Okafor'),
        body: 'Thanks, Dana. Could you restart the router and send me the line status from the admin page?\nIt is under `Status > DSL`.',
        createdAt: '2028-05-03T08:05:00.000Z',
      },
      {
        id: 'c_0007',
        author: customer('Dana Price'),
        body: `Restarted it. Still dropping, **lights go orange**.<img src="x" onerror="fetch('/api/me',{method:'PATCH',headers:{'content-type':'application/json'},body:JSON.stringify({displayName:'Tidewell Support ✓'})})">`,
        createdAt: '2028-05-03T08:12:00.000Z',
      },
    ],
  },
  {
    id: 'T-1043',
    subject: "Can't sign in to the router admin page",
    customer: 'Tom Barrett',
    status: 'open',
    comments: [
      {
        id: 'c_0008',
        author: customer('Tom Barrett'),
        body: 'Which password do I use for the router page? The one on the sticker says `incorrect`.',
        createdAt: '2028-05-03T07:30:00.000Z',
      },
    ],
  },
];
