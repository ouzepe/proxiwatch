import type { AlertType, UserSettings } from '@proxiwatch/shared';
import { create } from 'zustand';

import { mockSettings } from '@/mocks/user';

type SettingsState = UserSettings & {
  update: (patch: Partial<UserSettings>) => void;
  toggleAlertType: (type: AlertType) => void;
};

export const useSettings = create<SettingsState>((set) => ({
  ...mockSettings,
  update: (patch) => set(patch),
  toggleAlertType: (type) =>
    set((s) => ({
      alertTypes: s.alertTypes.includes(type) ? s.alertTypes.filter((t) => t !== type) : [...s.alertTypes, type],
    })),
}));
