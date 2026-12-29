import type { MissingReport } from '@proxiwatch/shared';
import { StyleSheet, View } from 'react-native';

import { colors, radii, spacing } from '@/theme';
import { formatDayTime, formatDistance } from '@/utils/format';

import { Badge, Card, Text } from '../ui';
import { PersonPhoto } from './PhotoPlaceholder';

type Props = { report: MissingReport; onPress: () => void };

export function missingTitle(r: Pick<MissingReport, 'firstName' | 'age'>) {
  return `${r.firstName}, ${r.age} ans`;
}

/** Ligne de la liste des disparitions. */
export function MissingCard({ report, onPress }: Props) {
  const title = missingTitle(report);
  return (
    <Card onPress={onPress} padding={spacing.lg} style={styles.card} accessibilityLabel={`Disparition : ${title}`}>
      <PersonPhoto uri={report.photoUrl} label={`Photo de ${report.firstName}`} size="thumb" style={styles.photo} />
      <View style={styles.body}>
        <View style={styles.header}>
          <Badge label="Disparition" tone="missing" size="sm" />
          <Text size="sm" color={colors.textSecondary}>
            {formatDistance(report.distanceM)}
          </Text>
        </View>
        <Text size="xl" weight="semibold" style={styles.title}>
          {title}
        </Text>
        <Text size="sm" color={colors.textSecondary} lineHeight={1.35}>
          {report.summary}
        </Text>
        <Text size="xs" color={colors.textSecondary} style={styles.when}>
          {formatDayTime(report.lastSeenAt)}
        </Text>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', gap: spacing.xl },
  photo: { width: 92, height: 112, borderRadius: radii.xl, overflow: 'hidden' },
  body: { flex: 1, minWidth: 0, gap: spacing.xs, paddingTop: spacing.xxs },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { marginTop: spacing.xs },
  when: { marginTop: 'auto' },
});
