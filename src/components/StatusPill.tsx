import type { TicketStatus } from '../../shared/types';

const LABELS: Record<TicketStatus, string> = { open: 'Open', pending: 'Pending', solved: 'Solved' };

export function StatusPill({ status }: { status: TicketStatus }) {
  return <span className={`status status-${status}`}>{LABELS[status]}</span>;
}
