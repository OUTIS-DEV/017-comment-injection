import { Router } from 'express';
import { MAX_COMMENT_LENGTH } from '../../shared/limits.js';
import type { HelpdeskStore } from '../store.js';

export function readCommentBody(body: unknown): string | null {
  if (typeof body !== 'string' || body.trim() === '' || body.length > MAX_COMMENT_LENGTH) return null;
  return body;
}

export const INVALID_COMMENT = {
  code: 'invalid_comment',
  message: `Comments must be between 1 and ${MAX_COMMENT_LENGTH} characters.`,
};

/** Tickets as the desk sees them, and replies from the signed-in agent. */
export function ticketRoutes({ store }: { store: HelpdeskStore }) {
  const router = Router();

  router.get('/', (_req, res) => {
    res.json({ tickets: store.listTickets() });
  });

  router.get('/:id', (req, res) => {
    const ticket = store.getTicket(req.params.id);
    if (!ticket) return res.status(404).json({ code: 'ticket_not_found', message: `No ticket ${req.params.id}.` });
    res.json({ ticket });
  });

  router.post('/:id/comments', (req, res) => {
    const body = readCommentBody(req.body?.body);
    if (body === null) return res.status(400).json(INVALID_COMMENT);
    const { displayName } = store.getAgent();
    const comment = store.addComment(req.params.id, { kind: 'agent', name: displayName }, body);
    if (!comment) return res.status(404).json({ code: 'ticket_not_found', message: `No ticket ${req.params.id}.` });
    res.status(201).json({ comment });
  });

  return router;
}
