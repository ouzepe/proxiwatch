import Constants from 'expo-constants';

/**
 * URL de l'API.
 * - EXPO_PUBLIC_API_URL si défini (fichier .env de l'app) ;
 * - sinon, en développement, l'IP de la machine qui sert Metro (fonctionne sur un vrai téléphone).
 */
function resolveApiUrl(): string {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL;
  if (fromEnv) return fromEnv.replace(/\/$/, '');
  const host = Constants.expoConfig?.hostUri?.split(':')[0];
  return `http://${host ?? 'localhost'}:4000`;
}

export const API_URL = resolveApiUrl();
