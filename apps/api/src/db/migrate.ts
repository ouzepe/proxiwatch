import { migrate } from 'drizzle-orm/postgres-js/migrator';
import { db, sql } from './client.js';
import { logger } from '../lib/logger.js';

await migrate(db, { migrationsFolder: new URL('./migrations', import.meta.url).pathname });
logger.info('Migrations appliquées');
await sql.end();
