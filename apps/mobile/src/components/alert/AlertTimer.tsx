import { StyleSheet, View } from 'react-native';

import { useElapsedSeconds } from '@/hooks/useElapsedSeconds';
import { colors } from '@/theme';
import { formatElapsed } from '@/utils/format';

import { Text } from '../ui';

export function AlertTimer({ since }: { since: number | null }) {
  const seconds = useElapsedSeconds(since);
  return (
    <View style={styles.container} accessibilityRole="timer" accessibilityLabel={`Alerte déclenchée depuis ${formatElapsed(seconds)}`}>
      <Text size="timer" weight="semibold" color={colors.onDark} tabular style={styles.value}>
        {formatElapsed(seconds)}
      </Text>
      <Text size="sm" color={colors.onDark}>
        depuis le déclenchement
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', gap: 2 },
  value: { lineHeight: 46 },
});
