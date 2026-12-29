import type { AppNotification } from '@proxiwatch/shared';

import { atTime, minutesAgo } from './time';

export const mockNotifications: AppNotification[] = [
  { id: 'n1', type: 'alert_nearby', title: 'Alerte à 350 m', body: 'Une personne a besoin d’aide rue Paul Bert.', createdAt: minutesAgo(2), readAt: null, targetId: 'a-paulbert' },
  { id: 'n2', type: 'missing_new', title: 'Nouvelle disparition', body: 'Rose, 82 ans, a été vue pour la dernière fois rue Garibaldi.', createdAt: minutesAgo(8), readAt: null, targetId: 'm-rose' },
  { id: 'n3', type: 'missing_found', title: 'Personne retrouvée', body: 'Bonne nouvelle : Sophie M. a été retrouvée saine et sauve. Merci pour votre aide.', createdAt: minutesAgo(120), readAt: minutesAgo(60), targetId: null },
  { id: 'n4', type: 'guardian_accepted', title: 'Nouveau gardien', body: 'Julien a accepté de devenir votre gardien.', createdAt: minutesAgo(300), readAt: minutesAgo(200), targetId: null },
  { id: 'n5', type: 'search_extended', title: 'Zone de recherche élargie', body: 'Les recherches pour Thomas, 16 ans, s’étendent vers le secteur sud-est.', createdAt: atTime(18, 45, 1), readAt: atTime(19, 0, 1), targetId: 'm-thomas' },
];
