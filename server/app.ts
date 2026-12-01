import express, { type ErrorRequestHandler } from 'express';
import { createLogger, type Logger } from './logger.js';
import { inboundRoutes } from './routes/inbound.js';
import { meRoutes } from './routes/me.js';
import { ticketRoutes } from './routes/tickets.js';
import { createHelpdeskStore } from './store.js';

export type AppOptions = {
  /** The server clock in milliseconds. Tests pin it so timestamps are stable. */
  now?: () => number;
  log?: Logger;
};

/** The page that sent a request, from the Referer header (path only). */
function fromPage(referer: string | undefined): string | null {
  if (!referer) return null;
  try {
    return new URL(referer).pathname;
  } catch {
    return null;
  }
}

export function createApp({ now = Date.now, log = createLogger(now) }: AppOptions = {}) {
  const store = createHelpdeskStore(now);
  const app = express();

  // Request log: method, path, status, error code, request size and the page that sent it.
  app.use('/api', (req, res, next) => {
    res.on('finish', () => {
      const parts = [`[http] ${req.method} ${req.originalUrl} ${res.statusCode}`];
      if (res.statusCode >= 400 && res.locals.code) parts.push(String(res.locals.code));
      if (req.headers['content-length']) parts.push(`(${req.headers['content-length']} bytes)`);
      const page = fromPage(req.headers.referer);
      if (page) parts.push(`from ${page}`);
      log(parts.join(' '));
    });
    const json = res.json.bind(res);
    res.json = (body: unknown) => {
      if (body && typeof body === 'object' && 'code' in body) res.locals.code = (body as { code: unknown }).code;
      return json(body);
    };
    next();
  });

  app.use(express.json());

  app.use('/api/me', meRoutes({ store, log }));
  app.use('/api/tickets', ticketRoutes({ store }));
  app.use('/api/inbound', inboundRoutes({ store, log }));

  app.use('/api', (_req, res) => {
    res.status(404).json({ code: 'not_found', message: 'No such endpoint.' });
  });

  const onError: ErrorRequestHandler = (error, req, res, _next) => {
    if (error?.type === 'entity.parse.failed') {
      return res.status(400).json({ code: 'invalid_json', message: 'The request body is not valid JSON.' });
    }
    if (error?.type === 'entity.too.large') {
      return res.status(413).json({ code: 'payload_too_large', message: 'Request body is too large.' });
    }
    log(`[error] ${req.method} ${req.originalUrl} ${error instanceof Error ? error.stack : String(error)}`);
    res.status(500).json({ code: 'internal_error', message: 'Something went wrong on our side.' });
  };
  app.use(onError);

  return app;
}
