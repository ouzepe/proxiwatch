import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useNearbyAlerts } from '@/api/hooks/alerts';
import { useMissingReports } from '@/api/hooks/missing';
import { AlertSheet } from '@/components/map/AlertSheet';
import { AlertsMap, type AlertsMapHandle } from '@/components/map/AlertsMap';
import { MapControls } from '@/components/map/MapControls';
import { MapFilters, type MapFilter } from '@/components/map/MapFilters';
import { MapSearchBar } from '@/components/map/MapSearchBar';
import { LocationBanner } from '@/components/map/LocationBanner';
import { DEFAULT_MAP_CENTER } from '@/location/constants';
import { useRequestLocationForSos } from '@/location/useRequestLocationForSos';
import { useLocation } from '@/stores/location';
import { useSettings } from '@/stores/settings';
import { colors, layout, spacing } from '@/theme';
import { callEmergency } from '@/utils/emergency';

export default function MapScreen() {
  const insets = useSafeAreaInsets();
  const radiusKm = useSettings((s) => s.radiusKm);
  const { permission, position, precise } = useLocation();
  const askLocation = useRequestLocationForSos();
  const [filter, setFilter] = useState<MapFilter>('all');
  const [query, setQuery] = useState('');
  const { data: alerts = [] } = useNearbyAlerts();
  const { data: missing = [] } = useMissingReports('nearby');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const mapRef = useRef<AlertsMapHandle>(null);

  const visibleAlerts = filter === 'missing' ? [] : alerts;
  const visibleMissing = filter === 'alerts' ? [] : missing;
  const selected = visibleAlerts.find((a) => a.id === selectedId) ?? visibleAlerts[0];

  return (
    <View style={styles.screen}>
      <AlertsMap
        ref={mapRef}
        center={position ?? DEFAULT_MAP_CENTER}
        me={position}
        radiusKm={radiusKm}
        alerts={visibleAlerts}
        missing={visibleMissing}
        selectedAlertId={selected?.id ?? null}
        onSelectAlert={setSelectedId}
        onSelectMissing={(id) => router.push({ pathname: '/disparitions/[id]', params: { id } })}
      />
      <View style={[styles.top, { top: insets.top + layout.screenPaddingTop }]}>
        <MapSearchBar value={query} onChangeText={setQuery} />
        <MapFilters value={filter} onChange={setFilter} />
        {permission !== 'granted' && <LocationBanner onEnable={askLocation} />}
        {permission === 'granted' && !precise && (
          <LocationBanner
            message="Position approximative · activez « Position exacte »"
            actionLabel="Réglages"
            onEnable={() => Linking.openSettings()}
          />
        )}
      </View>
      <View style={styles.controls} pointerEvents="box-none">
        <MapControls
          onZoomIn={() => mapRef.current?.zoomIn()}
          onZoomOut={() => mapRef.current?.zoomOut()}
          onRecenter={position ? () => mapRef.current?.recenter() : undefined}
        />
      </View>
      {selected && (
        <View style={[styles.sheet, { bottom: layout.tabBar.height + layout.tabBar.bottom + 16 + Math.max(insets.bottom - 20, 0) }]}>
          <AlertSheet alert={selected} onCallEmergency={() => callEmergency()} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.map },
  top: { position: 'absolute', left: layout.tabBar.inset, right: layout.tabBar.inset, gap: spacing.lg },
  sheet: { position: 'absolute', left: layout.tabBar.inset, right: layout.tabBar.inset },
  controls: { position: 'absolute', right: layout.tabBar.inset, top: '38%' },
});
