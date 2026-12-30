import { RADIUS_MAX_KM, RADIUS_MIN_KM, type AlertType } from '@proxiwatch/shared';
import Slider from '@react-native-community/slider';
import { StyleSheet, View } from 'react-native';

import { Chip, ListGroup, ListRow, Screen, ScreenHeader, SectionTitle, Text, Toggle } from '@/components/ui';
import { useSettings } from '@/stores/settings';
import { colors, radii, shadows, spacing } from '@/theme';

const CHANNELS = [
  { key: 'notifyPush', badge: 'App', label: 'Notifications push', hint: 'Sur ce téléphone' },
  { key: 'notifySms', badge: 'SMS', label: 'Alertes par SMS', hint: 'Même sans connexion internet' },
  { key: 'notifyEmail', badge: '@', label: 'Alertes par e-mail', hint: 'Récapitulatif et suivi' },
] as const;

const ALERT_TYPES: { value: AlertType; label: string }[] = [
  { value: 'danger', label: 'Personnes en danger' },
  { value: 'missing', label: 'Disparitions' },
  { value: 'found', label: 'Personnes retrouvées' },
];

export default function AlertPreferencesScreen() {
  const settings = useSettings();

  return (
    <Screen gap={spacing.xl}>
      <ScreenHeader title="Préférences d’alerte" />

      <SectionTitle>Canaux de réception</SectionTitle>
      <ListGroup>
        {CHANNELS.map((c) => (
          <ListRow
            key={c.key}
            title={c.label}
            subtitle={c.hint}
            leading={<ChannelBadge label={c.badge} />}
            trailing={
              <Toggle
                value={settings[c.key]}
                onValueChange={(v) => settings.update({ [c.key]: v })}
                accessibilityLabel={c.label}
              />
            }
          />
        ))}
      </ListGroup>

      <SectionTitle>Rayon d’action</SectionTitle>
      <View style={styles.radiusCard}>
        <View style={styles.radiusHeader}>
          <Text size="base" weight="semibold">
            Rayon de notification
          </Text>
          <Text size="4xl" weight="bold" color={colors.safeText}>
            {settings.radiusKm} km
          </Text>
        </View>
        <Slider
          minimumValue={RADIUS_MIN_KM}
          maximumValue={RADIUS_MAX_KM}
          step={1}
          value={settings.radiusKm}
          onValueChange={(v) => useSettings.setState({ radiusKm: Math.round(v) })}
          onSlidingComplete={(v) => settings.update({ radiusKm: Math.round(v) })}
          minimumTrackTintColor={colors.safe}
          maximumTrackTintColor={colors.toggleOff}
          thumbTintColor={colors.safe}
          accessibilityLabel="Rayon de notification"
          style={styles.slider}
        />
        <View style={styles.bounds}>
          <Text size="xs" color={colors.textSecondary}>
            {RADIUS_MIN_KM} km
          </Text>
          <Text size="xs" color={colors.textSecondary}>
            {RADIUS_MAX_KM} km
          </Text>
        </View>
        <Text size="sm" color={colors.textSecondary} lineHeight={1.45}>
          Vous recevez les alertes et les disparitions signalées dans ce périmètre autour de votre position.
        </Text>
      </View>

      <SectionTitle>Types d’alerte</SectionTitle>
      <View style={styles.types}>
        {ALERT_TYPES.map((t) => (
          <Chip
            key={t.value}
            label={t.label}
            selected={settings.alertTypes.includes(t.value)}
            onPress={() => settings.toggleAlertType(t.value)}
          />
        ))}
      </View>
    </Screen>
  );
}

function ChannelBadge({ label }: { label: string }) {
  return (
    <View style={styles.badge}>
      <Text size="xs" weight="bold" color={colors.safeText}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    width: 40,
    height: 40,
    borderRadius: radii.tile,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radiusCard: {
    backgroundColor: colors.surface,
    borderRadius: radii['3xl'],
    paddingVertical: spacing['3xl'],
    paddingHorizontal: spacing['2xl'],
    gap: spacing.lg,
    boxShadow: shadows.soft,
  },
  radiusHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  slider: { width: '100%', height: 28 },
  bounds: { flexDirection: 'row', justifyContent: 'space-between' },
  types: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
});
