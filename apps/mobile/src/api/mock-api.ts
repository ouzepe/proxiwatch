import type { AppNotification, Guardian, MissingReport, NearbyAlert } from '@proxiwatch/shared';

import { mockNearbyAlerts } from '@/mocks/alerts';
import { mockGuardians } from '@/mocks/guardians';
import { mockMissingReports } from '@/mocks/missing';
import { mockNotifications } from '@/mocks/notifications';

/**
 * Fausse API en mémoire (étape b). Mêmes signatures que la future API HTTP :
 * les hooks de `api/hooks` n'auront qu'à changer d'implémentation.
 */
const db = {
  guardians: structuredClone(mockGuardians),
  missing: structuredClone(mockMissingReports),
  notifications: structuredClone(mockNotifications),
  alerts: structuredClone(mockNearbyAlerts),
};

const latency = <T>(value: T, ms = 150) => new Promise<T>((resolve) => setTimeout(() => resolve(structuredClone(value)), ms));

export const mockApi = {
  listGuardians: () => latency<Guardian[]>(db.guardians),
  updateGuardian: (id: string, patch: Partial<Guardian>) => {
    db.guardians = db.guardians.map((g) => (g.id === id ? { ...g, ...patch } : g));
    return latency(db.guardians.find((g) => g.id === id)!);
  },
  addGuardian: (input: Pick<Guardian, 'name' | 'relation' | 'phone' | 'email'>) => {
    const guardian: Guardian = {
      ...input,
      id: `g-${Date.now()}`,
      notifySms: input.phone !== null,
      notifyEmail: input.email !== null,
      inviteStatus: 'pending',
    };
    db.guardians = [...db.guardians, guardian];
    return latency(guardian);
  },

  listNearbyAlerts: () => latency<NearbyAlert[]>(db.alerts),

  listMissing: (scope: 'nearby' | 'all') =>
    latency<MissingReport[]>(scope === 'nearby' ? db.missing.filter((m) => m.distanceM <= 2000) : db.missing),
  getMissing: (id: string) => {
    const report = db.missing.find((m) => m.id === id);
    if (!report) return Promise.reject(new Error('Annonce introuvable'));
    return latency(report);
  },

  listNotifications: () => latency<AppNotification[]>(db.notifications),
  markAllNotificationsRead: () => {
    const now = new Date().toISOString();
    db.notifications = db.notifications.map((n) => ({ ...n, readAt: n.readAt ?? now }));
    return latency(db.notifications);
  },
};
