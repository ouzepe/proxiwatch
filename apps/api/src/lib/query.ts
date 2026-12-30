import { RADIUS_DEFAULT_KM, RADIUS_MAX_KM, RADIUS_MIN_KM } from '@proxiwatch/shared';
import { z } from 'zod';

/** `?lat=&lng=&radiusKm=` : point de recherche (Paris par défaut) et rayon en kilomètres. */
export const originQuerySchema = z.object({
  lat: z.coerce.number().min(-90).max(90).default(48.8566),
  lng: z.coerce.number().min(-180).max(180).default(2.3522),
  radiusKm: z.coerce.number().min(RADIUS_MIN_KM).max(RADIUS_MAX_KM).default(RADIUS_DEFAULT_KM),
});
export type OriginQuery = z.infer<typeof originQuerySchema>;

export const idParamsSchema = z.object({ id: z.uuid('Identifiant invalide') });
