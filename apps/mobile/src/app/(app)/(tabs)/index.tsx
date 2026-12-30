import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { useNearbyAlerts } from '@/api/hooks/alerts';
import { useGuardians } from '@/api/hooks/guardians';
import { useHasUnreadNotifications } from '@/api/hooks/notifications';
import { NativeAdCard } from '@/components/ads/NativeAdCard';
import { GuardiansSummaryCard } from '@/components/home/GuardiansSummaryCard';
import { HomeHeader } from '@/components/home/HomeHeader';
import { NearbySummaryCard } from '@/components/home/NearbySummaryCard';
import { SafetyStatus } from '@/components/home/SafetyStatus';
import { SosButton } from '@/components/home/SosButton';
import { Screen } from '@/components/ui';
import { SosHint } from '@/components/home/SosHint';
import { useRequestLocationForSos } from '@/location/useRequestLocationForSos';
import { useHasLocationPermission, useLocation } from '@/stores/location';
import { useMyAlert } from '@/stores/alert';
import { useSession } from '@/stores/session';
import { useSettings } from '@/stores/settings';
import { spacing } from '@/theme';
import { initialOf } from '@/utils/format';

export default function HomeScreen() {
  const user = useSession((s) => s.user)!;
  const { radiusKm, silentSos } = useSettings();
  const startAlert = useMyAlert((s) => s.start);
  const locationGranted = useHasLocationPermission();
  const areaLabel = useLocation((s) => s.areaLabel);
  const askLocation = useRequestLocationForSos();
  const hasUnread = useHasUnreadNotifications();
  const { data: guardians = [] } = useGuardians();
  const { data: alerts = [] } = useNearbyAlerts();

  const activeGuardians = guardians.filter((g) => g.inviteStatus === 'accepted');
  const nearest = [...alerts].sort((a, b) => a.distanceM - b.distanceM)[0];

  const triggerSos = () => {
    startAlert({ position: useLocation.getState().position, addressLabel: areaLabel, silent: silentSos });
    router.push('/alerte');
  };

  return (
    <Screen withTabBar>
      <HomeHeader
        firstName={user.firstName}
        avatarUrl={user.avatarUrl}
        area={locationGranted ? (areaLabel ?? 'Localisation…') : 'Localisation désactivée'}
        radiusKm={radiusKm}
        hasUnread={hasUnread}
        onNotifications={() => router.push('/notifications')}
        onProfile={() => router.push('/profil')}
      />
      <View style={styles.status}>
        <SafetyStatus />
      </View>
      <View style={styles.sos}>
        <SosButton onTrigger={triggerSos} silent={silentSos} locked={!locationGranted} onLockedPress={askLocation} />
      </View>
      <SosHint locationGranted={locationGranted} />
      <View style={styles.cards}>
        <GuardiansSummaryCard
          activeCount={activeGuardians.length}
          initials={activeGuardians.slice(0, 3).map((g) => initialOf(g.name))}
          onPress={() => router.navigate('/gardiens')}
        />
        <NearbySummaryCard alertCount={alerts.length} nearest={nearest} onPress={() => router.navigate('/carte')} />
      </View>
      <View style={styles.ad}>
        <NativeAdCard />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  status: { marginTop: spacing['4xl'] },
  sos: { marginTop: spacing['3xl'] },
  cards: { flexDirection: 'row', gap: spacing.lg, marginTop: spacing['4xl'] },
  ad: { marginTop: spacing['2xl'] },
});
