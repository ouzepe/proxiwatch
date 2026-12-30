import { Pressable, StyleSheet, View } from 'react-native';

import { colors, radii, shadows, spacing } from '@/theme';

import { Icon } from '../icons/Icon';
import { Text } from '../ui';

type Props = { area: string; radiusKm: number; onPress: () => void };

/** Pastille « Paris 4e · 2 km » : ouvre le réglage du rayon. */
export function LocationPill({ area, radiusKm, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Secteur : ${area}, rayon de ${radiusKm} kilomètres. Modifier le rayon`}
      style={({ pressed }) => [styles.pill, pressed && { opacity: 0.85 }]}
    >
      <View style={styles.pin}>
        <Icon name="pin" size={14} color={colors.safeText} strokeWidth={2.4} />
      </View>
      <Text size="sm" weight="semibold" numberOfLines={1} style={styles.area}>
        {area}
      </Text>
      <Text size="sm" color={colors.news.separatorDot}>·</Text>
      <Text size="sm" color={colors.textBody}>{radiusKm} km</Text>
      <Icon name="chevronDown" size={16} color={colors.textSecondary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    height: 40,
    paddingLeft: spacing.ml,
    paddingRight: spacing.lg,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    boxShadow: shadows.soft,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexShrink: 1,
  },
  pin: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.safeSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  area: { flexShrink: 1 },
});
