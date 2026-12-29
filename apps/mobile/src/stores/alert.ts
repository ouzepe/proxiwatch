import { create } from 'zustand';

/**
 * Alerte SOS en cours de l'utilisateur.
 * Tant qu'une alerte est active, AUCUNE publicité ne doit être affichée.
 */
type AlertState = {
  activeSince: number | null;
  start: () => void;
  stop: () => void;
};

export const useMyAlert = create<AlertState>((set) => ({
  activeSince: null,
  start: () => set({ activeSince: Date.now() }),
  stop: () => set({ activeSince: null }),
}));

export const useIsAlertActive = () => useMyAlert((s) => s.activeSince !== null);
