import { Redis } from 'ioredis';
import { env } from '../config/env.js';

// maxRetriesPerRequest: null est requis par BullMQ.
export const redis = new Redis(env.REDIS_URL, { maxRetriesPerRequest: null, lazyConnect: true });
