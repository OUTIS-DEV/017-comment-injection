import type { Agent, ApiError, Ticket, TicketComment, TicketSummary } from '../../shared/types';

export class ApiRequestError extends Error {
  constructor(message: string, readonly status: number, readonly code: string) {
    super(message);
    this.name = 'ApiRequestError';
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      ...init,
      headers: { accept: 'application/json', ...(init?.body ? { 'content-type': 'application/json' } : {}) },
    });
  } catch {
    throw new ApiRequestError("We couldn't reach the helpdesk. Check your connection and try again.", 0, 'network_error');
  }
  const body = (await response.json().catch(() => null)) as (T & Partial<ApiError>) | null;
  if (!response.ok || body === null) {
    throw new ApiRequestError(body?.message ?? `The helpdesk answered HTTP ${response.status}.`, response.status, body?.code ?? 'http_error');
  }
  return body;
}

export async function getMe(): Promise<Agent> {
  return (await request<{ agent: Agent }>('/api/me')).agent;
}

export async function listTickets(): Promise<TicketSummary[]> {
  return (await request<{ tickets: TicketSummary[] }>('/api/tickets')).tickets;
}

export async function getTicket(id: string): Promise<Ticket> {
  return (await request<{ ticket: Ticket }>(`/api/tickets/${encodeURIComponent(id)}`)).ticket;
}

export async function postReply(ticketId: string, body: string): Promise<TicketComment> {
  const path = `/api/tickets/${encodeURIComponent(ticketId)}/comments`;
  return (await request<{ comment: TicketComment }>(path, { method: 'POST', body: JSON.stringify({ body }) })).comment;
}
