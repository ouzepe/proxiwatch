import type { LatLng } from '@proxiwatch/shared';
import type { Region } from 'react-native-maps';

export const toCoord = (p: LatLng) => ({ latitude: p.lat, longitude: p.lng });

/** Région qui englobe un cercle de `radiusKm` autour de `center`, avec une marge. */
export function regionForRadius(center: LatLng, radiusKm: number, margin = 1.25): Region {
  const latDelta = ((radiusKm * 2) / 111) * margin;
  const lngDelta = latDelta / Math.cos((center.lat * Math.PI) / 180);
  return { latitude: center.lat, longitude: center.lng, latitudeDelta: latDelta, longitudeDelta: lngDelta };
}
