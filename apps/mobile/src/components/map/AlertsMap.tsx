import type { LatLng, MissingReport, NearbyAlert } from '@proxiwatch/shared';
import { useEffect, useImperativeHandle, useRef, type Ref } from 'react';
import { Platform, StyleSheet } from 'react-native';
import MapView, { Circle, Marker, PROVIDER_DEFAULT, PROVIDER_GOOGLE, type Region } from 'react-native-maps';

import { colors } from '@/theme';

import { regionForRadius, toCoord } from './geo';
import { mapStyle } from './map-style';
import { AlertMarker, MissingMarker, MyLocationMarker } from './markers';

type Props = {
  /** Centre de la carte : ma position, ou Paris par défaut. */
  center: LatLng;
  /** Ma position (null si la localisation est refusée). */
  me: LatLng | null;
  radiusKm: number;
  alerts: NearbyAlert[];
  missing: MissingReport[];
  selectedAlertId: string | null;
  onSelectAlert: (id: string) => void;
  onSelectMissing: (id: string) => void;
  ref?: Ref<AlertsMapHandle>;
};

/** Actions exposées à l'écran (boutons de zoom et de recentrage). */
export type AlertsMapHandle = {
  zoomIn: () => void;
  zoomOut: () => void;
  recenter: () => void;
};

const ZOOM_FACTOR = 2;
const MIN_DELTA = 0.002;
const MAX_DELTA = 60;

/** Carte plein écran : périmètre, ma position, alertes et disparitions à proximité. */
export function AlertsMap({
  center,
  me,
  radiusKm,
  alerts,
  missing,
  selectedAlertId,
  onSelectAlert,
  onSelectMissing,
  ref,
}: Props) {
  const mapRef = useRef<MapView>(null);
  const regionRef = useRef<Region>(regionForRadius(center, radiusKm));

  const zoomBy = (factor: number) => {
    const r = regionRef.current;
    const clamp = (d: number) => Math.min(MAX_DELTA, Math.max(MIN_DELTA, d * factor));
    mapRef.current?.animateToRegion({ ...r, latitudeDelta: clamp(r.latitudeDelta), longitudeDelta: clamp(r.longitudeDelta) }, 250);
  };

  useImperativeHandle(ref, () => ({
    zoomIn: () => zoomBy(1 / ZOOM_FACTOR),
    zoomOut: () => zoomBy(ZOOM_FACTOR),
    recenter: () => mapRef.current?.animateToRegion(regionForRadius(center, radiusKm), 400),
  }));

  // Recentre la carte quand la position arrive ou change de zone.
  const { lat, lng } = center;
  useEffect(() => {
    mapRef.current?.animateToRegion(regionForRadius({ lat, lng }, radiusKm), 400);
  }, [lat, lng, radiusKm]);

  return (
    <MapView
      ref={mapRef}
      style={StyleSheet.absoluteFill}
      provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : PROVIDER_DEFAULT}
      customMapStyle={mapStyle}
      initialRegion={regionForRadius(center, radiusKm)}
      onRegionChangeComplete={(r) => {
        regionRef.current = r;
      }}
      showsPointsOfInterests={false}
      showsCompass={false}
      toolbarEnabled={false}
      accessibilityLabel="Carte des alertes à proximité"
    >
      {me && (
        <>
          <Circle
            center={toCoord(me)}
            radius={radiusKm * 1000}
            strokeColor={colors.safe}
            strokeWidth={2}
            lineDashPattern={[6, 6]}
            fillColor={colors.safeArea}
          />
          <Marker coordinate={toCoord(me)} anchor={{ x: 0.5, y: 0.5 }} tracksViewChanges={false} title="Ma position">
            <MyLocationMarker />
          </Marker>
        </>
      )}
      {alerts.map((a) => (
        <Marker
          key={a.id}
          coordinate={toCoord(a.position)}
          anchor={{ x: 0.5, y: 0.5 }}
          onPress={() => onSelectAlert(a.id)}
          tracksViewChanges={false}
        >
          <AlertMarker selected={a.id === selectedAlertId} />
        </Marker>
      ))}
      {missing.map((m) => (
        <Marker
          key={m.id}
          coordinate={toCoord(m.lastSeenPosition)}
          anchor={{ x: 0.5, y: 0.5 }}
          onPress={() => onSelectMissing(m.id)}
          tracksViewChanges={false}
        >
          <MissingMarker />
        </Marker>
      ))}
    </MapView>
  );
}
