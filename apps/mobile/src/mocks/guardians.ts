import type { Guardian } from '@proxiwatch/shared';

export const mockGuardians: Guardian[] = [
  { id: 'g-marie', name: 'Marie', relation: 'Maman', phone: '06 11 22 33 44', email: 'marie@email.com', notifySms: true, notifyEmail: true, inviteStatus: 'accepted' },
  { id: 'g-julien', name: 'Julien', relation: 'Frère', phone: '06 22 33 44 55', email: 'julien@email.com', notifySms: true, notifyEmail: false, inviteStatus: 'accepted' },
  { id: 'g-sarah', name: 'Sarah', relation: 'Amie', phone: '06 33 44 55 66', email: 'sarah@email.com', notifySms: false, notifyEmail: true, inviteStatus: 'accepted' },
];
