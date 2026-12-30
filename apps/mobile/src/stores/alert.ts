import type { LatLng } from '@proxiwatch/shared';
import { create } from 'zustand';

import { api } from '@/api/endpoints';

/**
 * Alerte SOS en cours de l'utilisateur.
 * Tant qu'une alerte est active, AUCUNE publicité ne doit être affichée.
 * L'écran passe en alerte tout de suite ; l'enregistrement côté serveur suit.
 */
type AlertState = {
  activeSince: number | null;
  alertId: string | null;
  /** Vrai si l'API n'a pas pu enregistrer l'alerte (réseau). */
  syncFailed: boolean;
  start: (input?: { position: LatLng | null; addressLabel: string | null; silent: boolean }) => void;
  stop: () => void;
};

export const useMyAlert = create<AlertState>((set, get) => ({
  activeSince: null,
  alertId: null,
  syncFailed: false,
  start: (input) => {
    set({ activeSince: Date.now(), alertId: null, syncFailed: false });
    api.alerts
      .start(input ?? { position: null, addressLabel: null, silent: false })
      .then((res) => {
        if (get().activeSince !== null) set({ alertId: res.id });
        else void api.alerts.close(res.id).catch(() => undefined);
      })
      .catch(() => set({ syncFailed: true }));
  },
  stop: () => {
    const { alertId } = get();
    set({ activeSince: null, alertId: null, syncFailed: false });
    if (alertId) void api.alerts.close(alertId).catch(() => undefined);
  },
}));

export const useIsAlertActive = () => useMyAlert((s) => s.activeSince !== null);
