import type { AuthTokens } from '@proxiwatch/shared';
import * as SecureStore from 'expo-secure-store';

import { API_URL } from '@/config';

const REFRESH_KEY = 'proxiwatch.refreshToken';

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    /** Erreurs par champ renvoyées par l'API (validation zod). */
    public readonly fieldErrors: Record<string, string[] | undefined> = {},
  ) {
    super(message);
  }
}

// --- Jetons ---------------------------------------------------------------

let accessToken: string | null = null;
let refreshInFlight: Promise<boolean> | null = null;
let onSessionExpired: (() => void) | null = null;

export const authTokens = {
  async save(tokens: Pick<AuthTokens, 'accessToken' | 'refreshToken'>) {
    accessToken = tokens.accessToken;
    await SecureStore.setItemAsync(REFRESH_KEY, tokens.refreshToken);
  },
  async clear() {
    accessToken = null;
    await SecureStore.deleteItemAsync(REFRESH_KEY).catch(() => undefined);
  },
  getRefreshToken: () => SecureStore.getItemAsync(REFRESH_KEY),
  hasAccessToken: () => accessToken !== null,
  /** Appelé quand la session ne peut plus être renouvelée (déconnexion forcée). */
  onExpired(handler: () => void) {
    onSessionExpired = handler;
  },
};

/** Renouvelle le jeton d'accès avec le refresh token (une seule requête à la fois). */
export function refreshAccessToken(): Promise<boolean> {
  refreshInFlight ??= (async () => {
    const refreshToken = await authTokens.getRefreshToken();
    if (!refreshToken) return false;
    try {
      const tokens = await request<AuthTokens>('/v1/auth/refresh', { method: 'POST', json: { refreshToken }, auth: false });
      await authTokens.save(tokens);
      return true;
    } catch (err) {
      // Refus explicite du serveur : la session est morte. Erreur réseau : on garde le jeton pour plus tard.
      if (err instanceof ApiError && err.status === 401) await authTokens.clear();
      return false;
    }
  })().finally(() => {
    refreshInFlight = null;
  });
  return refreshInFlight;
}

// --- Requêtes -------------------------------------------------------------

type Options = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  json?: unknown;
  /** Corps brut (envoi d'image). */
  body?: Blob;
  contentType?: string;
  query?: Record<string, string | number | undefined>;
  /** Envoie le jeton d'accès (par défaut). */
  auth?: boolean;
};

function buildUrl(path: string, query?: Options['query']) {
  const params = Object.entries(query ?? {})
    .filter(([, v]) => v !== undefined)
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
    .join('&');
  return `${API_URL}${path}${params ? `?${params}` : ''}`;
}

/** Message quand le serveur ne renvoie pas d'erreur lisible (proxy, autre serveur sur le port…). */
function fallbackMessage(status: number, method: string, path: string): string {
  if (status === 404) return `Action introuvable sur le serveur (${method} ${path}). Vérifiez l’adresse de l’API (${API_URL}).`;
  if (status === 413) return 'Fichier trop volumineux.';
  if (status === 429) return 'Trop de tentatives. Patientez quelques minutes avant de réessayer.';
  if (status >= 500) return `Le serveur a rencontré une erreur (HTTP ${status}). Réessayez dans un instant.`;
  return `Réponse inattendue du serveur (HTTP ${status}) pour ${method} ${path}.`;
}

async function request<T>(path: string, opts: Options = {}, retried = false): Promise<T> {
  const auth = opts.auth ?? true;
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (opts.json !== undefined) headers['Content-Type'] = 'application/json';
  if (opts.body) headers['Content-Type'] = opts.contentType ?? 'application/octet-stream';
  if (auth && accessToken) headers.Authorization = `Bearer ${accessToken}`;

  let res: Response;
  try {
    res = await fetch(buildUrl(path, opts.query), {
      method: opts.method ?? 'GET',
      headers,
      body: opts.json !== undefined ? JSON.stringify(opts.json) : opts.body,
    });
  } catch {
    throw new ApiError(
      0,
      'network_error',
      __DEV__
        ? `Impossible de joindre l’API (${API_URL}). Vérifiez que « pnpm dev:api » tourne et que le téléphone est sur le même Wi-Fi que l’ordinateur.`
        : 'Impossible de joindre le serveur. Vérifiez votre connexion internet.',
    );
  }

  if (res.status === 401 && auth && !retried) {
    if (await refreshAccessToken()) return request<T>(path, opts, true);
    onSessionExpired?.();
  }

  if (res.status === 204) return undefined as T;
  const data = (await res.json().catch(() => null)) as
    | (T & { error?: { code?: string; message?: string; details?: { fieldErrors?: Record<string, string[]> } } })
    | null;
  if (!res.ok) {
    throw new ApiError(
      res.status,
      data?.error?.code ?? 'http_error',
      data?.error?.message ?? fallbackMessage(res.status, opts.method ?? 'GET', path),
      data?.error?.details?.fieldErrors ?? {},
    );
  }
  return data as T;
}

export const apiFetch = request;
