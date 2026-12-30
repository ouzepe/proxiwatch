import type { AppNotification, NotificationType } from '@proxiwatch/shared';
import { StyleSheet, View } from 'react-native';

import { colors, radii, spacing } from '@/theme';
import { formatRelative } from '@/utils/format';

import type { IconName } from '../icons/Icon';
import { Card, IconTile, StatusDot, Text, type TileTone } from '../ui';

const APPEARANCE: Record<NotificationType, { icon: IconName; tone: TileTone; strokeWidth: number }> = {
  alert_nearby: { icon: 'shieldAlert', tone: 'danger', strokeWidth: 2 },
  missing_new: { icon: 'megaphoneSmall', tone: 'missing', strokeWidth: 2 },
  missing_seen: { icon: 'eye', tone: 'missing', strokeWidth: 2 },
  missing_found: { icon: 'check', tone: 'safe', strokeWidth: 2.2 },
  guardian_accepted: { icon: 'userCheck', tone: 'neutral', strokeWidth: 1.9 },
  search_extended: { icon: 'radius', tone: 'neutral', strokeWidth: 1.9 },
};

type Props = {
  notification: AppNotification;
  /** Notification ancienne : fond translucide, sans ombre. */
  faded?: boolean;
  onPress?: () => void;
};

export function NotificationItem({ notification, faded = false, onPress }: Props) {
  const a = APPEARANCE[notification.type];
  const unread = notification.readAt === null;
  const isDangerTone = notification.type === 'alert_nearby';
  return (
    <Card
      onPress={onPress}
      padding={spacing.xl}
      radius={radii['3xl']}
      variant={faded ? 'translucent' : 'default'}
      style={styles.card}
      accessibilityLabel={`${notification.title}. ${notification.body}`}
    >
      <IconTile
        icon={a.icon}
        tone={a.tone}
        size={44}
        strokeWidth={a.strokeWidth}
        iconColor={isDangerTone ? colors.dangerStrong : faded ? colors.textSecondary : undefined}
      />
      <View style={styles.body}>
        <View style={styles.header}>
          <Text size="base" weight="semibold" style={styles.title}>
            {notification.title}
          </Text>
          <View style={styles.meta}>
            <Text size="xs" color={colors.textSecondary}>
              {formatRelative(notification.createdAt)}
            </Text>
            {unread && <StatusDot color={colors.danger} />}
          </View>
        </View>
        <Text size="sm" color={colors.textSecondary} lineHeight={1.4}>
          {notification.body}
        </Text>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', gap: spacing.lg },
  body: { flex: 1, gap: 3 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.md },
  title: { flexShrink: 1 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
});
