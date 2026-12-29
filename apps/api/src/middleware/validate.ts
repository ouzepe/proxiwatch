import type { RequestHandler } from 'express';
import type { ZodType } from 'zod';

type Schemas = { body?: ZodType; query?: ZodType; params?: ZodType };

/**
 * Valide `body`, `query` et `params` avec zod.
 * Les données validées remplacent les données brutes ; une erreur part au gestionnaire d'erreurs (400).
 */
export const validate =
  (schemas: Schemas): RequestHandler =>
  (req, _res, next) => {
    if (schemas.body) req.body = schemas.body.parse(req.body);
    if (schemas.params) req.params = schemas.params.parse(req.params) as typeof req.params;
    if (schemas.query) Object.defineProperty(req, 'query', { value: schemas.query.parse(req.query) });
    next();
  };
