import { RADIUS_DEFAULT_KM, type User, type UserSettings } from '@proxiwatch/shared';

export const mockUser: User = {
  id: 'u-lea',
  firstName: 'Léa',
  lastName: 'Martin',
  email: 'lea.martin@email.com',
  phone: '06 12 34 56 78',
  avatarUrl: null,
  verified: true,
};

export const mockSettings: UserSettings = {
  radiusKm: RADIUS_DEFAULT_KM,
  notifyPush: true,
  notifySms: true,
  notifyEmail: false,
  alertTypes: ['danger', 'missing'],
  silentSos: false,
  locationSharing: true,
  biometricUnlock: true,
};
