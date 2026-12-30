import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { env } from '../config/env.js';
import * as schema from './schema.js';

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '::1']);
const isLocal = LOCAL_HOSTS.has(new URL(env.DATABASE_URL).hostname);

/**
 * - `prepare: false` : compatible avec le pooler Supabase (mode transaction).
 * - `ssl: 'require'` : connexion chiffrée obligatoire vers une base distante (Supabase),
 *   même si `?sslmode=require` venait à disparaître de DATABASE_URL. La base locale reste en clair.
 */
export const sql = postgres(env.DATABASE_URL, {
  prepare: false,
  max: 10,
  ...(isLocal ? {} : { ssl: 'require' as const }),
});
export const db = drizzle(sql, { schema });
export type Db = typeof db;
