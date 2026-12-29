import type { LatLng } from '@proxiwatch/shared';
import { Platform, StyleSheet, View } from 'react-native';
import MapView, { Circle, Marker, PROVIDER_DEFAULT, PROVIDER_GOOGLE } from 'react-native-maps';

import { colors, radii, spacing } from '@/theme';

import { regionForRadius, toCoord } from '../map/geo';
import { mapStyle } from '../map/map-style';
import { Text } from '../ui';

type Props = { center: LatLng; radiusKm: number };

/** Mini-carte non interactive : zone de recherche autour du dernier lieu connu. */
export function SearchZoneMap({ center, radiusKm }: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.map} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <MapView
          style={StyleSheet.absoluteFill}
          provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : PROVIDER_DEFAULT}
          customMapStyle={mapStyle}
          initialRegion={regionForRadius(center, radiusKm, 1.15)}
          scrollEnabled={false}
          zoomEnabled={false}
          rotateEnabled={false}
          pitchEnabled={false}
          liteMode
          showsPointsOfInterests={false}
        >
          <Circle
            center={toCoord(center)}
            radius={radiusKm * 1000}
            strokeColor={colors.danger}
            strokeWidth={2}
            fillColor={colors.dangerZone}
          />
          <Marker coordinate={toCoord(center)} anchor={{ x: 0.5, y: 0.5 }} tracksViewChanges={false}>
            <View style={styles.dot} />
          </Marker>
        </MapView>
      </View>
      <Text size="xs" color={colors.textSecondary}>
        Rayon de {radiusKm} km autour du dernier lieu connu
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.md },
  map: { height: 168, borderRadius: radii['3xl'], overflow: 'hidden', backgroundColor: colors.map },
  dot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.danger,
    borderWidth: 3,
    borderColor: colors.surface,
  },
});
