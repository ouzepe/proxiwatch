import { createServer } from 'node:http';
import { createApp } from './app.js';
import { sql } from './db/client.js';
import { env } from './config/env.js';
import { logger } from './lib/logger.js';
import { redis } from './lib/redis.js';

const server = createServer(createApp());

await redis.connect().catch((err) => logger.warn({ err }, 'Redis indisponible au démarrage'));

server.listen(env.PORT, '0.0.0.0', () => {
  logger.info(`API ProxiWatch prête sur http://localhost:${env.PORT}`);
});

async function shutdown(signal: string) {
  logger.info(`${signal} reçu, arrêt…`);
  server.close();
  await Promise.allSettled([sql.end({ timeout: 5 }), redis.quit()]);
  process.exit(0);
}
process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));
