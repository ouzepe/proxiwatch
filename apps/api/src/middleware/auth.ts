import type { Request, RequestHandler } from 'express';

import { env } from '../config/env.js';
import { verifyAccessToken } from '../lib/jwt.js';
import { HttpError } from './error.js';

/** Exige un jeton d'accès valide (`Authorization: Bearer …`). */
export const requireAuth: RequestHandler = (req, _res, next) => {
  const header = req.get('authorization') ?? '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  const userId = token ? verifyAccessToken(token, env.JWT_ACCESS_SECRET) : null;
  if (!userId) throw new HttpError(401, 'unauthorized', 'Session expirée, reconnectez-vous');
  req.userId = userId;
  next();
};

/** Identifiant de l'utilisateur connecté (à n'appeler qu'après `requireAuth`). */
export function currentUserId(req: Request): string {
  if (!req.userId) throw new HttpError(401, 'unauthorized', 'Session expirée, reconnectez-vous');
  return req.userId;
}
