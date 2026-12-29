import type { NearbyAlert } from '@proxiwatch/shared';
import { StyleSheet, View } from 'react-native';

import { colors, radii, shadows, spacing } from '@/theme';
import { formatDistance, formatRelative } from '@/utils/format';

import { Badge, Button, Text } from '../ui';

type Props = { alert: NearbyAlert; onGo: () => void; onCallEmergency: () => void };

/** Fiche de l'alerte sélectionnée sur la carte. */
export function AlertSheet({ alert, onGo, onCallEmergency }: Props) {
  return (
    <View style={styles.sheet} accessibilityLabel="Alerte à proximité">
      <View style={styles.header}>
        <Badge label="Alerte en cours" tone="danger" withDot />
        <Text size="sm" color={colors.textSecondary}>
          {formatRelative(alert.startedAt)}
        </Text>
      </View>
      <Text size="2xl" weight="semibold" style={styles.title}>
        Une personne a besoin d’aide
      </Text>
      <Text size="md" color={colors.textSecondary}>
        À {formatDistance(alert.distanceM)} · {alert.addressLabel}
      </Text>
      <View style={styles.actions}>
        <Button label="M’y rendre" size="md" onPress={onGo} style={styles.action} />
        <Button label="Appeler le 112" size="md" variant="dangerOutline" onPress={onCallEmergency} style={styles.action} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: {
    backgroundColor: colors.surface,
    borderRadius: radii.sheet,
    padding: spacing['4xl'],
    gap: spacing.sm,
    boxShadow: shadows.sheet,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { marginTop: spacing.sm },
  actions: { flexDirection: 'row', gap: spacing.ml, marginTop: spacing.lg },
  action: { flex: 1, paddingHorizontal: spacing.md },
});
