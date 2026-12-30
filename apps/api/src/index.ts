import { createServer } from 'node:http';
import { createApp } from './app.js';
import { sql } from './db/client.js';
import { env } from './config/env.js';
import { logger } from './lib/logger.js';
import { redis } from './lib/redis.js';

const server = createServer(createApp());

if (redis) await redis.connect().catch((err) => logger.warn({ err }, 'Redis indisponible au démarrage'));

/** Affiche la base utilisée (sans le mot de passe) pour savoir où les données sont enregistrées. */
async function checkDatabase() {
  const url = new URL(env.DATABASE_URL);
  const where = `${url.hostname}:${url.port || 5432}${url.pathname}`;
  try {
    const [row] = await sql<{ users: number }[]>`SELECT count(*)::int AS users FROM app.users`;
    logger.info(`Base de données : ${where} — schéma « app », ${row?.users ?? 0} compte(s)`);
  } catch (err) {
    const code = (err as { code?: string }).code;
    logger.error(
      { err },
      code === '42P01' || code === '3F000'
        ? `Base ${where} joignable mais pas migrée : lancez « pnpm db:migrate »`
        : `Base de données injoignable (${where}) : vérifiez DATABASE_URL et votre connexion`,
    );
  }
}

server.listen(env.PORT, '0.0.0.0', () => {
  logger.info(`API ProxiWatch prête sur http://localhost:${env.PORT}`);
  void checkDatabase();
});

async function shutdown(signal: string) {
  logger.info(`${signal} reçu, arrêt…`);
  server.close();
  await Promise.allSettled([sql.end({ timeout: 5 }), redis?.quit()]);
  process.exit(0);
}
process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));
