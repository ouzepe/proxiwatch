import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { pinoHttp } from 'pino-http';
import { env } from './config/env.js';
import { logger } from './lib/logger.js';
import { UPLOADS_DIR } from './lib/paths.js';
import { errorHandler, notFound } from './middleware/error.js';
import { rootRouter, v1Router } from './routes.js';

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  // Les images sont lues par l'app mobile : ressource partageable entre origines.
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(cors({ origin: env.CORS_ORIGINS.length ? env.CORS_ORIGINS : true }));
  app.use(express.json({ limit: '1mb' }));
  app.use(pinoHttp({ logger }));

  app.use('/uploads', express.static(UPLOADS_DIR, { maxAge: '7d', index: false, dotfiles: 'deny' }));
  app.use(rootRouter);
  app.use('/v1', v1Router);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
