import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { env } from '../config/env.js';
import * as schema from './schema.js';

// `prepare: false` : compatible avec le pooler Supabase (mode transaction).
export const sql = postgres(env.DATABASE_URL, { prepare: false, max: 10 });
export const db = drizzle(sql, { schema });
export type Db = typeof db;
