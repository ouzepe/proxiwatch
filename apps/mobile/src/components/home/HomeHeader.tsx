import { Pressable, StyleSheet, View } from 'react-native';

import { colors, shadows, spacing } from '@/theme';

import { Icon } from '../icons/Icon';
import { Avatar, IconButton, StatusDot, Text } from '../ui';

type Props = {
  firstName: string;
  avatarUrl?: string | null;
  area: string;
  radiusKm: number;
  hasUnread: boolean;
  onNotifications: () => void;
  onProfile: () => void;
};

export function HomeHeader({ firstName, avatarUrl, area, radiusKm, hasUnread, onNotifications, onProfile }: Props) {
  return (
    <View style={styles.row}>
      <View style={styles.texts}>
        <Text size="5xl" weight="semibold" letterSpacing={-0.3} accessibilityRole="header">
          Bonjour, {firstName}
        </Text>
        <View style={styles.location}>
          <Icon name="pin" size={16} color={colors.textSecondary} />
          <Text size="md" color={colors.textSecondary}>
            {area} · périmètre de {radiusKm} km
          </Text>
        </View>
      </View>
      <View style={styles.actions}>
        <IconButton
          icon="bell"
          size={48}
          iconSize={22}
          accessibilityLabel={hasUnread ? 'Notifications, non lues' : 'Notifications'}
          onPress={onNotifications}
        >
          {hasUnread && (
            <View style={styles.unread}>
              <StatusDot color={colors.danger} size={9} borderColor={colors.surface} />
            </View>
          )}
        </IconButton>
        <Pressable onPress={onProfile} accessibilityRole="button" accessibilityLabel="Mon profil">
          <Avatar initial={firstName.charAt(0)} uri={avatarUrl} size={48} borderWidth={3} shadow={shadows.button} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  texts: { gap: spacing.xs, flexShrink: 1 },
  location: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  actions: { flexDirection: 'row', gap: spacing.ml },
  unread: { position: 'absolute', top: 10, right: 11 },
});
