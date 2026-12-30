import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError, z } from 'zod';
import { logger } from '../lib/logger.js';

export class HttpError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

/** Noms lisibles des champs, pour des messages de validation compréhensibles. */
const FIELD_LABELS: Record<string, string> = {
  firstName: 'prénom',
  lastName: 'nom',
  name: 'prénom',
  email: 'e-mail',
  phone: 'téléphone',
  password: 'mot de passe',
  acceptTerms: 'conditions d’utilisation',
  relation: 'lien',
  title: 'titre',
  category: 'catégorie',
  refreshToken: 'jeton de session',
  lat: 'latitude',
  lng: 'longitude',
  radiusKm: 'rayon',
  id: 'identifiant',
};

export const notFound: RequestHandler = (req, res) => {
  res.status(404).json({
    error: {
      code: 'route_not_found',
      message:
        `Route inconnue : ${req.method} ${req.originalUrl}. ` +
        'Le serveur qui répond ne propose pas cette action : l’API est sans doute une ancienne version. ' +
        'Redémarrez-la avec « pnpm dev:api ».',
    },
  });
};

type PgLikeError = { code?: string; message?: string; detail?: string; constraint_name?: string; table_name?: string };

/** Erreur Postgres ou réseau, éventuellement enveloppée par Drizzle (`cause`). */
function pgError(err: unknown): PgLikeError | null {
  let cur: unknown = err;
  for (let i = 0; i < 3 && cur; i++) {
    if (typeof cur === 'object' && cur !== null && 'code' in cur && typeof (cur as PgLikeError).code === 'string') {
      return cur as PgLikeError;
    }
    cur = typeof cur === 'object' && cur !== null && 'cause' in cur ? (cur as { cause: unknown }).cause : null;
  }
  return null;
}

/** Traduit les erreurs de la base en réponses claires (base arrêtée, migrations manquantes…). */
function fromDatabase(err: unknown): HttpError | null {
  const pg = pgError(err);
  if (!pg?.code) return null;
  switch (pg.code) {
    case 'ECONNREFUSED':
    case 'ENOTFOUND':
    case 'ETIMEDOUT':
    case 'CONNECT_TIMEOUT':
    case 'CONNECTION_CLOSED':
    case '57P03':
      return new HttpError(503, 'database_unavailable', 'La base de données ne répond pas. Lancez « pnpm db:start » puis réessayez.');
    case '28P01':
    case '28000':
      return new HttpError(503, 'database_auth_failed', 'La base de données refuse la connexion : vérifiez DATABASE_URL dans apps/api/.env.');
    case '3D000':
      return new HttpError(503, 'database_missing', 'La base indiquée dans DATABASE_URL n’existe pas.');
    case '42P01':
    case '42703':
    case '42704':
    case '3F000':
      return new HttpError(
        503,
        'database_not_migrated',
        `La base n’est pas à jour (${pg.message ?? 'table ou colonne manquante'}). Lancez « pnpm db:migrate » puis redémarrez l’API.`,
      );
    case '42883':
      return new HttpError(503, 'postgis_missing', 'Fonction PostGIS introuvable : l’extension PostGIS n’est pas installée ou pas accessible.');
    case '23505':
      return new HttpError(409, 'already_exists', 'Cette donnée existe déjà (doublon refusé par la base).');
    case '23503':
      return new HttpError(409, 'related_data_missing', 'Donnée liée introuvable : elle a peut-être été supprimée.');
    case '23514':
      return new HttpError(400, 'value_rejected', `Valeur refusée par la base (${pg.constraint_name ?? 'contrainte'}).`);
    default:
      return null;
  }
}

/** « e-mail : Adresse e-mail invalide ; mot de passe : 8 caractères minimum » */
function describeZod(err: ZodError): string {
  const parts = err.issues.slice(0, 4).map((issue) => {
    const field = String(issue.path[0] ?? '');
    const label = FIELD_LABELS[field] ?? (field || 'requête');
    return `${label} : ${issue.message}`;
  });
  const more = err.issues.length > 4 ? ` (+${err.issues.length - 4})` : '';
  return `Données invalides — ${parts.join(' ; ')}${more}`;
}

export const errorHandler: ErrorRequestHandler = (err, req, res, _next) => {
  if (err instanceof ZodError) {
    res.status(400).json({ error: { code: 'validation_error', message: describeZod(err), details: z.flattenError(err) } });
    return;
  }
  if (err instanceof HttpError) {
    res.status(err.status).json({ error: { code: err.code, message: err.message } });
    return;
  }
  // Corps de requête illisible ou trop gros (express.json / express.raw).
  if (typeof err === 'object' && err !== null && 'type' in err) {
    if (err.type === 'entity.parse.failed') {
      res.status(400).json({ error: { code: 'invalid_json', message: 'Le corps de la requête n’est pas du JSON valide.' } });
      return;
    }
    if (err.type === 'entity.too.large') {
      res.status(413).json({ error: { code: 'payload_too_large', message: 'Fichier ou données trop volumineux.' } });
      return;
    }
  }
  const db = fromDatabase(err);
  if (db) {
    logger.error({ err, path: req.originalUrl }, db.message);
    res.status(db.status).json({ error: { code: db.code, message: db.message } });
    return;
  }
  const requestId = String((req as { id?: unknown }).id ?? '');
  logger.error({ err, path: req.originalUrl, requestId }, 'Erreur non gérée');
  res.status(500).json({
    error: {
      code: 'internal_error',
      message: `Erreur interne du serveur sur ${req.method} ${req.originalUrl}. Le détail est dans le terminal de l’API${requestId ? ` (requête ${requestId})` : ''}.`,
    },
  });
};
