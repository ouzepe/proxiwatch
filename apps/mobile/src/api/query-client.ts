import { QueryClient } from '@tanstack/react-query';

import { ApiError } from './client';

/** Client de cache partagé (vidé à la déconnexion). */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Pas de nouvel essai sur une erreur « métier » (4xx) : seulement sur le réseau ou le serveur.
      retry: (count, err) => count < 2 && !(err instanceof ApiError && err.status >= 400 && err.status < 500),
    },
  },
});
