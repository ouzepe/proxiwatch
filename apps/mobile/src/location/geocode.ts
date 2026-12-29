import * as Location from 'expo-location';

import type { LatLng } from '@proxiwatch/shared';

/** Libellé court du quartier : « Lyon 3e », « Paris 11e », sinon la ville. */
export async function areaLabelFor(position: LatLng): Promise<string | null> {
  try {
    const [place] = await Location.reverseGeocodeAsync({ latitude: position.lat, longitude: position.lng });
    if (!place) return null;
    const city = place.city ?? place.subregion ?? place.region;
    const arrondissement = place.district?.match(/^(\d+)/)?.[1] ?? place.postalCode?.match(/^(?:75|69|13)0?(\d{1,2})$/)?.[1];
    if (city && arrondissement) return `${city} ${Number(arrondissement)}e`;
    return city ?? null;
  } catch {
    return null;
  }
}
