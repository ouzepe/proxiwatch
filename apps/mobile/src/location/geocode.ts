import * as Location from 'expo-location';

import type { LatLng } from '@proxiwatch/shared';

/** Libellé court du quartier : « Paris 4e », « Paris 11e », sinon la ville. */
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

/** Adresse lisible du point : « 12 Rue de Rivoli, Paris », sinon le quartier. */
export async function streetLabelFor(position: LatLng): Promise<string | null> {
  try {
    const [place] = await Location.reverseGeocodeAsync({ latitude: position.lat, longitude: position.lng });
    if (!place) return null;
    const street = [place.streetNumber, place.street].filter(Boolean).join(' ') || place.name;
    const city = place.city ?? place.subregion;
    return [street, city].filter(Boolean).join(', ') || null;
  } catch {
    return null;
  }
}

/** Coordonnées d'une adresse saisie (« 12 rue de Rivoli, Paris »), ou null si introuvable. */
export async function positionOfAddress(address: string): Promise<LatLng | null> {
  try {
    const [hit] = await Location.geocodeAsync(address);
    return hit ? { lat: hit.latitude, lng: hit.longitude } : null;
  } catch {
    return null;
  }
}
