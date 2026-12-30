import type { Health } from '@proxiwatch/shared';

import { sql } from '../../db/client.js';
import { redis } from '../../lib/redis.js';

type ServiceStatus = 'up' | 'down';

async function probe(fn: () => Promise<unknown>): Promise<ServiceStatus> {
  try {
    await fn();
    return 'up';
  } catch {
    return 'down';
  }
}

/** Vérifie la base, l'extension PostGIS et Redis. */
export async function getHealth(): Promise<Health> {
  const [database, postgis, redisStatus] = await Promise.all([
    probe(() => sql`select 1`),
    probe(() => sql`select extensions.postgis_version()`),
    redis ? probe(() => redis!.ping()) : Promise.resolve('disabled' as const),
  ]);
  const services = { database, postgis, redis: redisStatus };
  return {
    status: Object.values(services).every((s) => s !== 'down') ? 'ok' : 'degraded',
    version: process.env.npm_package_version ?? '0.1.0',
    services,
  };
}
