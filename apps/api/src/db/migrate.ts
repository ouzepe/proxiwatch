import { resolve } from 'node:path';

import { migrate } from 'drizzle-orm/postgres-js/migrator';
import { db, sql } from './client.js';
import { logger } from '../lib/logger.js';

// L'API est toujours lancée depuis apps/api (pnpm --filter), en développement comme en production.
await migrate(db, { migrationsFolder: resolve(process.cwd(), 'src/db/migrations') });
logger.info('Migrations appliquées');
await sql.end();
