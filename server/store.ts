import type { Agent, CommentAuthor, Ticket, TicketComment, TicketSummary } from '../shared/types.js';
import { SEED_AGENT, SEED_TICKETS } from './seed.js';

type StoredTicket = Omit<Ticket, 'commentCount' | 'updatedAt'>;

/** In-memory helpdesk data, reset every time the API starts. */
export function createHelpdeskStore(now: () => number) {
  const agent: Agent = { ...SEED_AGENT };
  const tickets = new Map<string, StoredTicket>(
    SEED_TICKETS.map((ticket) => [
      ticket.id,
      { ...ticket, comments: ticket.comments.map((comment) => ({ ...comment, ticketId: ticket.id })) },
    ]),
  );
  let nextComment = 1 + SEED_TICKETS.reduce((count, ticket) => count + ticket.comments.length, 0);

  function summarise(ticket: StoredTicket): Ticket {
    const updatedAt = ticket.comments.at(-1)?.createdAt ?? new Date(0).toISOString();
    return { ...ticket, comments: [...ticket.comments], updatedAt, commentCount: ticket.comments.length };
  }

  return {
    getAgent(): Agent {
      return { ...agent };
    },

    renameAgent(displayName: string): { before: string; after: Agent } {
      const before = agent.displayName;
      agent.displayName = displayName;
      return { before, after: { ...agent } };
    },

    listTickets(): TicketSummary[] {
      return [...tickets.values()]
        .map(summarise)
        .map(({ comments: _comments, ...summary }) => summary)
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt) || a.id.localeCompare(b.id));
    },

    getTicket(id: string): Ticket | undefined {
      const ticket = tickets.get(id);
      return ticket && summarise(ticket);
    },

    /** Stores the body exactly as written; formatting happens when it is shown. */
    addComment(ticketId: string, author: CommentAuthor, body: string): TicketComment | undefined {
      const ticket = tickets.get(ticketId);
      if (!ticket) return undefined;
      const comment: TicketComment = {
        id: `c_${String(nextComment++).padStart(4, '0')}`,
        ticketId,
        author: { ...author },
        body,
        createdAt: new Date(now()).toISOString(),
      };
      ticket.comments.push(comment);
      if (author.kind === 'customer' && ticket.status === 'pending') ticket.status = 'open';
      return comment;
    },
  };
}

export type HelpdeskStore = ReturnType<typeof createHelpdeskStore>;
