/** Rayon de réception des alertes, en kilomètres. */
export const RADIUS_MIN_KM = 1;
export const RADIUS_MAX_KM = 20;
export const RADIUS_DEFAULT_KM = 2;

/** Durée de maintien du bouton SOS avant déclenchement. */
export const SOS_HOLD_MS = 3000;

/** Les positions d'une alerte sont supprimées ce délai après sa clôture. */
export const ALERT_LOCATION_RETENTION_HOURS = 48;

/** Anti-abus : nombre maximal d'alertes SOS par utilisateur sur la fenêtre. */
export const SOS_RATE_LIMIT_MAX = 3;
export const SOS_RATE_LIMIT_WINDOW_MINUTES = 60;

/** Précision d'arrondi de la position de veille (mètres). */
export const WATCH_POSITION_PRECISION_M = 200;

export const EMERGENCY_NUMBERS = { europe: '112', police: '17' } as const;
