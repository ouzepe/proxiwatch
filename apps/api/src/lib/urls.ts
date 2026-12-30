import type { Request } from 'express';

/**
 * Les images sont stockées en chemin relatif (`/uploads/...`).
 * L'API renvoie une URL absolue construite sur l'hôte de la requête, qui marche donc
 * aussi bien sur le simulateur que sur un téléphone du même réseau.
 */
export function absoluteUrl(req: Request, path: string | null): string | null {
  if (!path) return null;
  if (/^https?:\/\//.test(path)) return path;
  return `${req.protocol}://${req.get('host')}${path.startsWith('/') ? path : `/${path}`}`;
}
