import { Router } from 'express';

import { healthRoutes } from './modules/health/health.routes.js';

/** Routes publiques hors version (sondes). */
export const rootRouter = Router();
rootRouter.use(healthRoutes);

/**
 * API métier versionnée, montée sous /v1.
 * Chaque module ajoute son routeur ici (auth, alerts, guardians, missing…).
 */
export const v1Router = Router();
