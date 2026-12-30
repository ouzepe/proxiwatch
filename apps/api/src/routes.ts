import { Router } from 'express';

import { alertRoutes } from './modules/alerts/alerts.routes.js';
import { authRoutes } from './modules/auth/auth.routes.js';
import { guardianRoutes } from './modules/guardians/guardians.routes.js';
import { healthRoutes } from './modules/health/health.routes.js';
import { missingRoutes } from './modules/missing/missing.routes.js';
import { newsRoutes } from './modules/news/news.routes.js';
import { notificationRoutes } from './modules/notifications/notifications.routes.js';
import { uploadRoutes } from './modules/uploads/uploads.routes.js';

/** Routes publiques hors version (sondes). */
export const rootRouter = Router();
rootRouter.use(healthRoutes);

/**
 * API métier versionnée, montée sous /v1.
 * Chaque module ajoute son routeur ici (auth, alerts, guardians, missing…).
 */
export const v1Router = Router();

/** Permet à l'app de vérifier qu'elle parle à une API à jour. */
v1Router.get('/', (_req, res) => {
  res.json({ name: 'ProxiWatch API', version: 'v1', routes: ['auth', 'me', 'guardians', 'missing', 'alerts', 'news', 'notifications', 'uploads'] });
});
v1Router.use(authRoutes);
v1Router.use(guardianRoutes);
v1Router.use(missingRoutes);
v1Router.use(alertRoutes);
v1Router.use(newsRoutes);
v1Router.use(notificationRoutes);
v1Router.use(uploadRoutes);
