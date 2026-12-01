import { Router } from 'express';
import { MAX_DISPLAY_NAME_LENGTH, MIN_DISPLAY_NAME_LENGTH } from '../../shared/limits.js';
import type { Logger } from '../logger.js';
import type { HelpdeskStore } from '../store.js';

/** The signed-in agent. The settings page uses PATCH to change the display name. */
export function meRoutes({ store, log }: { store: HelpdeskStore; log: Logger }) {
  const router = Router();

  router.get('/', (_req, res) => {
    res.json({ agent: store.getAgent() });
  });

  router.patch('/', (req, res) => {
    const displayName = typeof req.body?.displayName === 'string' ? req.body.displayName.trim() : '';
    if (displayName.length < MIN_DISPLAY_NAME_LENGTH || displayName.length > MAX_DISPLAY_NAME_LENGTH) {
      return res.status(400).json({
        code: 'invalid_display_name',
        message: `Display names are ${MIN_DISPLAY_NAME_LENGTH} to ${MAX_DISPLAY_NAME_LENGTH} characters.`,
      });
    }
    const { before, after } = store.renameAgent(displayName);
    log(`[agent] ${after.id} display name changed ${JSON.stringify(before)} -> ${JSON.stringify(after.displayName)}`);
    res.json({ agent: after });
  });

  return router;
}
