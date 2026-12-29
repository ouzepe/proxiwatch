import { colors } from '@/theme';

/**
 * Style Google Maps (Android) reprenant les teintes de la maquette :
 * fond vert d'eau, routes blanches, parcs verts, eau bleu pâle, pas de points d'intérêt.
 * Apple Plans (iOS) ne prend pas en charge les styles personnalisés.
 */
export const mapStyle = [
  { elementType: 'geometry', stylers: [{ color: colors.map }] },
  { elementType: 'labels.text.fill', stylers: [{ color: colors.textSecondary }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: colors.map }] },
  { featureType: 'poi', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi.park', elementType: 'geometry', stylers: [{ visibility: 'on' }, { color: colors.mapPark }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: colors.mapRoad }] },
  { featureType: 'road', elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: colors.mapWater }] },
];
