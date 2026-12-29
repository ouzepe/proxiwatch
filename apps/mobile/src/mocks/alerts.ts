import type { NearbyAlert } from '@proxiwatch/shared';

import { minutesAgo } from './time';

export const mockNearbyAlerts: NearbyAlert[] = [
  {
    id: 'a-paulbert',
    status: 'active',
    startedAt: minutesAgo(2),
    position: { lat: 45.7616, lng: 4.8526 },
    distanceM: 350,
    addressLabel: 'Rue Paul Bert, Lyon 3e',
  },
];

/** Adresse factice affichée pendant ma propre alerte. */
export const mockMyAlertAddress = 'Rue Garibaldi, Lyon 3e';
