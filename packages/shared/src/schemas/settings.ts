import { z } from 'zod';
import { RADIUS_DEFAULT_KM, RADIUS_MAX_KM, RADIUS_MIN_KM } from '../constants';

export const alertTypeSchema = z.enum(['danger', 'missing', 'found']);
export type AlertType = z.infer<typeof alertTypeSchema>;

export const userSettingsSchema = z.object({
  radiusKm: z.number().int().min(RADIUS_MIN_KM).max(RADIUS_MAX_KM).default(RADIUS_DEFAULT_KM),
  notifyPush: z.boolean(),
  notifySms: z.boolean(),
  notifyEmail: z.boolean(),
  alertTypes: z.array(alertTypeSchema),
  silentSos: z.boolean(),
  locationSharing: z.boolean(),
  biometricUnlock: z.boolean(),
});
export type UserSettings = z.infer<typeof userSettingsSchema>;
