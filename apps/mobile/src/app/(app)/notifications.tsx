import type { AppNotification } from '@proxiwatch/shared';
import { router } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';

import { useMarkAllNotificationsRead, useMarkNotificationRead, useNotifications } from '@/api/hooks/notifications';
import { NotificationItem } from '@/components/notifications/NotificationItem';
import { Screen, ScreenHeader, SectionTitle, Text } from '@/components/ui';
import { colors, radii, spacing } from '@/theme';

function isToday(iso: string) {
  return new Date(iso).toDateString() === new Date().toDateString();
}

function targetOf(n: AppNotification): (() => void) | undefined {
  if (!n.targetId) return undefined;
  if (n.type === 'alert_nearby') return () => router.navigate('/carte');
  if (n.type === 'missing_new' || n.type === 'search_extended' || n.type === 'missing_seen' || n.type === 'missing_found') {
    return () => router.push({ pathname: '/disparitions/[id]', params: { id: n.targetId! } });
  }
  return undefined;
}

export default function NotificationsScreen() {
  const { data = [] } = useNotifications();
  const markAll = useMarkAllNotificationsRead();
  const markRead = useMarkNotificationRead();
  const open = (n: AppNotification) => () => {
    if (!n.readAt) markRead.mutate(n.id);
    targetOf(n)?.();
  };
  const today = data.filter((n) => isToday(n.createdAt));
  const earlier = data.filter((n) => !isToday(n.createdAt));

  return (
    <Screen gap={spacing.xl}>
      <ScreenHeader
        title="Notifications"
        right={
          <Pressable
            onPress={() => markAll.mutate()}
            accessibilityRole="button"
            style={({ pressed }) => [styles.markAll, pressed && { opacity: 0.8 }]}
          >
            <Text size="sm" weight="semibold">
              Tout marquer lu
            </Text>
          </Pressable>
        }
      />
      {today.length > 0 && <SectionTitle>Aujourd’hui</SectionTitle>}
      {today.map((n) => (
        <NotificationItem key={n.id} notification={n} onPress={open(n)} />
      ))}
      {earlier.length > 0 && <SectionTitle>Plus tôt</SectionTitle>}
      {earlier.map((n) => (
        <NotificationItem key={n.id} notification={n} faded onPress={targetOf(n)} />
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  markAll: {
    height: 40,
    paddingHorizontal: spacing.xl,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    justifyContent: 'center',
  },
});
