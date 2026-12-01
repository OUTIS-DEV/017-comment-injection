import { useEffect, useState } from 'react';
import type { TicketSummary } from '../../shared/types';
import { listTickets } from '../api/client';
import { StatusPill } from '../components/StatusPill';
import { navigate, ticketPath } from '../lib/navigation';
import { formatTime } from '../lib/time';

export function InboxPage() {
  const [tickets, setTickets] = useState<TicketSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listTickets().then(setTickets, (failure: Error) => setError(failure.message));
  }, []);

  if (error) return <p role="alert" className="error">{error}</p>;
  if (!tickets) return <p>Loading tickets…</p>;

  return (
    <section>
      <h1>Inbox</h1>
      <table className="inbox">
        <thead>
          <tr><th scope="col">Ticket</th><th scope="col">Subject</th><th scope="col">Customer</th><th scope="col">Status</th><th scope="col">Updated</th></tr>
        </thead>
        <tbody>
          {tickets.map((ticket) => (
            <tr key={ticket.id}>
              <td>{ticket.id}</td>
              <td>
                <a href={ticketPath(ticket.id)} onClick={(event) => { event.preventDefault(); navigate(ticketPath(ticket.id)); }}>
                  {ticket.subject}
                </a>
              </td>
              <td>{ticket.customer}</td>
              <td><StatusPill status={ticket.status} /></td>
              <td>{formatTime(ticket.updatedAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
