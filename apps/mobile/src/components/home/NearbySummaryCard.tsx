import { StyleSheet, View } from 'react-native';

import { colors, spacing } from '@/theme';
import { formatDistance, formatRelative } from '@/utils/format';

import { StatusDot, Text } from '../ui';
import { SummaryCard } from './SummaryCard';

type Props = {
  alertCount: number;
  nearest?: { distanceM: number; startedAt: string };
  onPress: () => void;
};

export function NearbySummaryCard({ alertCount, nearest, onPress }: Props) {
  return (
    <SummaryCard label="Autour de vous" onPress={onPress}>
      <View style={styles.row}>
        {alertCount > 0 && <StatusDot color={colors.danger} size={9} />}
        <Text size="2xl" weight="semibold">
          {alertCount === 0 ? 'Aucune alerte' : `${alertCount} ${alertCount > 1 ? 'alertes' : 'alerte'}`}
        </Text>
      </View>
      <Text size="sm" color={colors.textSecondary}>
        {nearest
          ? `à ${formatDistance(nearest.distanceM)} · ${formatRelative(nearest.startedAt)}`
          : 'Tout est calme'}
      </Text>
    </SummaryCard>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md } });
