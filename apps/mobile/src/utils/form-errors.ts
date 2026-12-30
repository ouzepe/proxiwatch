import { ApiError } from '@/api/client';

export type FieldErrors<K extends string> = Partial<Record<K, string>>;

/** Première erreur de validation (schémas zod de `@proxiwatch/shared`) de chaque champ. */
export function zodFieldErrors<K extends string>(error: { issues: readonly { path: readonly PropertyKey[]; message: string }[] }): FieldErrors<K> {
  const out: FieldErrors<K> = {};
  for (const issue of error.issues) {
    const key = issue.path[0] as K | undefined;
    if (key && !out[key]) out[key] = issue.message;
  }
  return out;
}

/** Erreurs par champ renvoyées par l'API (400 validation_error). */
export function apiFieldErrors<K extends string>(err: ApiError): FieldErrors<K> {
  const out: FieldErrors<K> = {};
  for (const [key, messages] of Object.entries(err.fieldErrors)) {
    if (messages?.[0]) out[key as K] = messages[0];
  }
  return out;
}

/** Message lisible pour une erreur inattendue. */
export function errorMessage(err: unknown): string {
  if (err instanceof ApiError) {
    // En développement, le code et le statut aident à savoir d'où vient le problème.
    return __DEV__ && err.status !== 0 ? `${err.message}\n[${err.code} · HTTP ${err.status}]` : err.message;
  }
  if (err instanceof Error && __DEV__) return `Erreur dans l’app : ${err.message}`;
  return 'Une erreur inattendue est survenue. Réessayez.';
}
