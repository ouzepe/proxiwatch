import { StyleSheet, View } from 'react-native';

import { colors, radii, spacing } from '@/theme';

import { Text } from '../ui';

/** Case d'information (« Vue pour la dernière fois », « Lieu »). */
export function InfoTile({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.tile}>
      <Text size="xs" color={colors.textSecondary}>
        {label}
      </Text>
      <Text size="base" weight="semibold">
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { flex: 1, backgroundColor: colors.background, borderRadius: radii['2xl'], padding: spacing.xl, gap: spacing.xs },
});
