import { RADIUS_DEFAULT_KM, type AlertType, type UserSettings, type UserSettingsPatch } from '@proxiwatch/shared';
import { Alert } from 'react-native';
import { create } from 'zustand';

import { api } from '@/api/endpoints';
import { errorMessage } from '@/utils/form-errors';

/** Valeurs affichées avant le chargement du compte. */
const DEFAULT_SETTINGS: UserSettings = {
  radiusKm: RADIUS_DEFAULT_KM,
  notifyPush: true,
  notifySms: true,
  notifyEmail: false,
  alertTypes: ['danger', 'missing', 'found'],
  silentSos: false,
  locationSharing: true,
  biometricUnlock: false,
};

type SettingsState = UserSettings & {
  /** Remplace les réglages par ceux du serveur (connexion). */
  hydrate: (settings: UserSettings) => void;
  reset: () => void;
  /** Mise à jour immédiate à l'écran, enregistrée par l'API (annulée en cas d'erreur). */
  update: (patch: UserSettingsPatch) => void;
  toggleAlertType: (type: AlertType) => void;
};

const pick = (s: SettingsState): UserSettings => ({
  radiusKm: s.radiusKm,
  notifyPush: s.notifyPush,
  notifySms: s.notifySms,
  notifyEmail: s.notifyEmail,
  alertTypes: s.alertTypes,
  silentSos: s.silentSos,
  locationSharing: s.locationSharing,
  biometricUnlock: s.biometricUnlock,
});

export const useSettings = create<SettingsState>((set, get) => ({
  ...DEFAULT_SETTINGS,
  hydrate: (settings) => set(settings),
  reset: () => set(DEFAULT_SETTINGS),
  update: (patch) => {
    const previous = pick(get());
    set(patch);
    api.settings.update(patch).then(
      (saved) => set(saved),
      (err: unknown) => {
        set(previous);
        Alert.alert('Réglage non enregistré', errorMessage(err));
      },
    );
  },
  toggleAlertType: (type) => {
    const types = get().alertTypes;
    get().update({ alertTypes: types.includes(type) ? types.filter((t) => t !== type) : [...types, type] });
  },
}));
