import type { Request, RequestHandler } from 'express';

import { HttpError } from './error.js';

/**
 * Limiteur en mémoire (fenêtre glissante) pour les routes sensibles (connexion, inscription).
 * Suffisant pour une instance unique ; à déplacer dans Redis si l'API est répartie sur plusieurs serveurs.
 */
export function rateLimit(opts: { windowMs: number; max: number; key: (req: Request) => string }): RequestHandler {
  const hits = new Map<string, number[]>();
  return (req, res, next) => {
    const now = Date.now();
    const key = opts.key(req);
    const recent = (hits.get(key) ?? []).filter((t) => now - t < opts.windowMs);
    if (recent.length >= opts.max) {
      const retryAfter = Math.ceil((opts.windowMs - (now - recent[0]!)) / 1000);
      res.setHeader('Retry-After', String(retryAfter));
      throw new HttpError(429, 'too_many_requests', 'Trop de tentatives, réessayez dans quelques minutes');
    }
    recent.push(now);
    hits.set(key, recent);
    if (hits.size > 10_000) hits.clear();
    next();
  };
}
