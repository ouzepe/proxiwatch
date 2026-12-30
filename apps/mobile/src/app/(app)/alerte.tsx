import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { useGuardians } from '@/api/hooks/guardians';
import { ActiveAlertPill } from '@/components/alert/ActiveAlertPill';
import { AlertBeacon } from '@/components/alert/AlertBeacon';
import { AlertStatusList, type AlertStatusItem } from '@/components/alert/AlertStatusList';
import { AlertTimer } from '@/components/alert/AlertTimer';
import { Button, Screen, Text } from '@/components/ui';
import { useStreetAddress } from '@/location/useStreetAddress';
import { useMyAlert } from '@/stores/alert';
import { useSettings } from '@/stores/settings';
import { colors, spacing } from '@/theme';
import { callEmergency } from '@/utils/emergency';

/**
 * Alerte active : écran rouge plein écran.
 * Règle métier : aucune publicité ici.
 */
export default function ActiveAlertScreen() {
  const { activeSince, stop } = useMyAlert();
  const radiusKm = useSettings((s) => s.radiusKm);
  const { data: guardians = [] } = useGuardians();
  const { data: address } = useStreetAddress();

  const notified = guardians.filter((g) => g.inviteStatus === 'accepted' && (g.notifySms || g.notifyEmail));
  const usesSms = notified.some((g) => g.notifySms);
  const usesEmail = notified.some((g) => g.notifyEmail);
  const channels = [usesSms && 'SMS', usesEmail && 'e-mail'].filter(Boolean).join(' et ');

  const items: AlertStatusItem[] = [
    {
      icon: 'users',
      title: `${notified.length} ${notified.length > 1 ? 'gardiens prévenus' : 'gardien prévenu'}`,
      subtitle: channels ? `Par ${channels}` : 'Aucun canal activé',
    },
    { icon: 'radius', title: `Visible dans un rayon de ${radiusKm} km`, subtitle: 'Les utilisateurs proches voient votre position' },
    { icon: 'pin', title: 'Position partagée en direct', subtitle: address ?? 'Localisation en cours…' },
  ];

  const markSafe = () => {
    stop();
    router.back();
  };

  return (
    <Screen background={colors.dangerStrong} scroll>
      <ActiveAlertPill />
      <Text size="8xl" weight="semibold" color={colors.onDark} letterSpacing={-0.4} style={styles.title} accessibilityRole="header">
        Alerte envoyée
      </Text>
      <Text size="base" color={colors.onDark} lineHeight={1.4} style={styles.subtitle}>
        Restez où vous êtes si vous le pouvez. De l’aide arrive.
      </Text>

      <View style={styles.center}>
        <AlertBeacon />
        <AlertTimer since={activeSince} />
      </View>

      <View style={styles.list}>
        <AlertStatusList items={items} />
      </View>

      <View style={styles.actions}>
        <Button label="Je suis en sécurité" variant="light" size="lg" onPress={markSafe} />
        <Button label="Appeler le 112" variant="outlineLight" size="lg" onPress={() => callEmergency()} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: spacing['3xl'] },
  subtitle: { marginTop: spacing.sm },
  center: { marginTop: spacing['6xl'], alignItems: 'center', gap: spacing.xl },
  list: { marginTop: spacing['5xl'] },
  actions: { marginTop: 'auto', paddingTop: spacing['5xl'], gap: spacing.ml },
});
