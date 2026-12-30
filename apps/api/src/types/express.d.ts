import 'express';

declare global {
  namespace Express {
    interface Request {
      /** Défini par `requireAuth` : identifiant de l'utilisateur connecté. */
      userId?: string;
    }
  }
}

export {};
