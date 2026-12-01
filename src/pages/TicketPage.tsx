import { useEffect, useState } from 'react';
import type { Ticket } from '../../shared/types';
import { getTicket } from '../api/client';
import { CommentThread } from '../components/CommentThread';
import { ReplyForm } from '../components/ReplyForm';
import { StatusPill } from '../components/StatusPill';

export function TicketPage({ ticketId }: { ticketId: string }) {
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let current = true;
    setTicket(null);
    setError(null);
    getTicket(ticketId).then(
      (loaded) => current && setTicket(loaded),
      (failure: Error) => current && setError(failure.message),
    );
    return () => {
      current = false;
    };
  }, [ticketId]);

  if (error) return <p role="alert" className="error">{error}</p>;
  if (!ticket) return <p>Loading {ticketId}…</p>;

  return (
    <article className="ticket">
      <p className="ticket-id">{ticket.id} · {ticket.customer} <StatusPill status={ticket.status} /></p>
      <h1>{ticket.subject}</h1>
      <CommentThread comments={ticket.comments} />
      <ReplyForm
        ticketId={ticket.id}
        onPosted={(comment) => setTicket({ ...ticket, comments: [...ticket.comments, comment], commentCount: ticket.commentCount + 1 })}
      />
    </article>
  );
}
