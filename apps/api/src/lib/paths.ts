import { resolve } from 'node:path';

/** Dossier des fichiers publics (images), servi sous /uploads. L'API est lancée depuis apps/api. */
export const UPLOADS_DIR = resolve(process.cwd(), 'public/uploads');
