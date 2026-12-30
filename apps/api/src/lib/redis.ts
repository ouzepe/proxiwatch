import { Redis } from 'ioredis';
import { env } from '../config/env.js';

/**
 * Client Redis, ou null si REDIS_URL n'est pas renseignée (hébergement gratuit sans Redis).
 * maxRetriesPerRequest: null est requis par BullMQ.
 */
export const redis = env.REDIS_URL ? new Redis(env.REDIS_URL, { maxRetriesPerRequest: null, lazyConnect: true }) : null;
