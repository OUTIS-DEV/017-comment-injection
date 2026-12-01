export type Agent = {
  id: string;
  displayName: string;
  team: string;
};

export type CommentAuthor = {
  kind: 'customer' | 'agent';
  name: string;
};

export type TicketComment = {
  id: string;
  ticketId: string;
  author: CommentAuthor;
  /** Exactly what the author wrote: plain text with a little markdown (see shared/limits.ts). */
  body: string;
  createdAt: string;
};

export type TicketStatus = 'open' | 'pending' | 'solved';

export type TicketSummary = {
  id: string;
  subject: string;
  customer: string;
  status: TicketStatus;
  updatedAt: string;
  commentCount: number;
};

export type Ticket = TicketSummary & { comments: TicketComment[] };

export type ApiError = { code: string; message: string };
