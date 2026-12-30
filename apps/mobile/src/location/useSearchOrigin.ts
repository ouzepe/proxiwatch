import type { LatLng } from '@proxiwatch/shared';
import { useMemo } from 'react';

import { useLocation } from '@/stores/location';

import { DEFAULT_MAP_CENTER } from './constants';

/** ~110 m : évite de relancer les requêtes « à proximité » à chaque petit déplacement GPS. */
const ORIGIN_DECIMALS = 3;
const round = (v: number) => Number(v.toFixed(ORIGIN_DECIMALS));

/**
 * Point de référence des recherches à proximité (alertes, disparitions, actualités) :
 * la position de l'appareil, ou Paris si la localisation est refusée.
 * Arrondi pour servir de clé de cache stable.
 */
export function useSearchOrigin(): LatLng {
  const position = useLocation((s) => s.position);
  const lat = round((position ?? DEFAULT_MAP_CENTER).lat);
  const lng = round((position ?? DEFAULT_MAP_CENTER).lng);
  return useMemo(() => ({ lat, lng }), [lat, lng]);
}
