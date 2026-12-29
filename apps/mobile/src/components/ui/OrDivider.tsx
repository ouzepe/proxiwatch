import { StyleSheet, View } from 'react-native';

import { colors, spacing } from '@/theme';

import { Text } from './Text';

export function OrDivider({ label = 'ou' }: { label?: string }) {
  return (
    <View style={styles.row}>
      <View style={styles.line} />
      <Text size="sm" color={colors.textSecondary}>
        {label}
      </Text>
      <View style={styles.line} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  line: { flex: 1, height: 1, backgroundColor: colors.divider },
});
