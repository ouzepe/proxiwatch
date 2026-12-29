import { StyleSheet, View } from 'react-native';

import { colors, radii, spacing } from '@/theme';

import { StatusDot, Text } from '../ui';

export function ActiveAlertPill() {
  return (
    <View style={styles.pill}>
      <StatusDot color={colors.onDark} size={8} ringColor={colors.alertOverlay.dotRing} />
      <Text size="sm" weight="semibold" color={colors.onDark}>
        Alerte active
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.alertOverlay.pill,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    borderRadius: radii.pill,
  },
});
