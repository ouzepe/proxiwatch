import { EMERGENCY_NUMBERS, type LatLng } from '@proxiwatch/shared';
import { Linking, Platform } from 'react-native';

export function callEmergency(number: string = EMERGENCY_NUMBERS.europe) {
  return Linking.openURL(`tel:${number}`);
}

/** Ouvre l'itinéraire vers un point dans l'app de navigation du téléphone. */
export function openDirections(to: LatLng) {
  const dest = `${to.lat},${to.lng}`;
  const url =
    Platform.OS === 'ios'
      ? `http://maps.apple.com/?daddr=${dest}&dirflg=w`
      : `https://www.google.com/maps/dir/?api=1&destination=${dest}&travelmode=walking`;
  return Linking.openURL(url);
}
