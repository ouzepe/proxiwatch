import { StyleSheet, View } from 'react-native';

import { colors, radii, shadows, spacing } from '@/theme';

import { StatusDot, Text } from '../ui';

/** Pastille « Vous êtes en sécurité ». */
export function SafetyStatus() {
  return (
    <View style={styles.pill} accessibilityRole="text">
      <StatusDot color={colors.safe} size={10} ringColor={colors.safeRing} />
      <Text size="md" weight="semibold">
        Vous êtes en sécurité
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.ml,
    backgroundColor: colors.surface,
    borderRadius: radii.pill,
    paddingVertical: spacing.ml,
    paddingLeft: spacing.lg,
    paddingRight: spacing['2xl'],
    boxShadow: shadows.soft,
  },
});
