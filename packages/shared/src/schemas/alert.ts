import { z } from 'zod';
import { latLngSchema } from './common';

export const alertStatusSchema = z.enum(['active', 'closed', 'cancelled']);

export const nearbyAlertSchema = z.object({
  id: z.string(),
  status: alertStatusSchema,
  startedAt: z.iso.datetime(),
  position: latLngSchema,
  distanceM: z.number().nonnegative(),
  addressLabel: z.string(),
});
export type NearbyAlert = z.infer<typeof nearbyAlertSchema>;
