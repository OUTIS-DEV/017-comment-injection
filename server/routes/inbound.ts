import { Router } from 'express';
import type { Logger } from '../logger.js';
import type { HelpdeskStore } from '../store.js';
import { INVALID_COMMENT, readCommentBody } from './tickets.js';

/**
 * The email gateway posts every customer reply here. Customers write whatever
 * they like; the body is stored exactly as received.
 */
export function inboundRoutes({ store, log }: { store: HelpdeskStore; log: Logger }) {
  const router = Router();

  router.post('/email', (req, res) => {
    const { ticketId, from } = req.body ?? {};
    const body = readCommentBody(req.body?.body);
    if (typeof ticketId !== 'string' || typeof from !== 'string' || from.trim() === '') {
      return res.status(400).json({ code: 'invalid_email', message: 'ticketId and from are required.' });
    }
    if (body === null) return res.status(400).json(INVALID_COMMENT);
    const comment = store.addComment(ticketId, { kind: 'customer', name: from.trim() }, body);
    if (!comment) return res.status(404).json({ code: 'ticket_not_found', message: `No ticket ${ticketId}.` });
    log(`[inbound] ${ticketId} comment ${comment.id} from ${comment.author.name} (${body.length} chars)`);
    res.status(201).json({ comment });
  });

  return router;
}
