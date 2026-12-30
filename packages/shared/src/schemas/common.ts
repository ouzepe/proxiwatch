import { z } from 'zod';

export const latLngSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
});
export type LatLng = z.infer<typeof latLngSchema>;

export const healthSchema = z.object({
  status: z.enum(['ok', 'degraded']),
  version: z.string(),
  services: z.object({
    database: z.enum(['up', 'down']),
    postgis: z.enum(['up', 'down']),
    /** `disabled` : REDIS_URL non renseignée (Redis n'est pas encore utilisé par les fonctionnalités). */
    redis: z.enum(['up', 'down', 'disabled']),
  }),
});
export type Health = z.infer<typeof healthSchema>;
