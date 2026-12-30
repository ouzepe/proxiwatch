import { Pressable, StyleSheet, View } from 'react-native';

import { colors, radii, shadows, spacing } from '@/theme';

import { Icon } from '../icons/Icon';
import { Text } from '../ui';

type Props = {
  onEnable: () => void;
  message?: string;
  actionLabel?: string;
};

/** Bandeau de la carte : localisation refusée (carte centrée sur Paris) ou position approximative. */
export function LocationBanner({
  onEnable,
  message = 'Localisation désactivée · carte centrée sur Paris',
  actionLabel = 'Activer',
}: Props) {
  return (
    <View style={styles.banner}>
      <Icon name="pin" size={18} color={colors.dangerText} />
      <Text size="sm" color={colors.text} style={styles.text}>
        {message}
      </Text>
      <Pressable onPress={onEnable} accessibilityRole="button" hitSlop={8}>
        <Text size="sm" weight="semibold" color={colors.safeText}>
          {actionLabel}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    paddingVertical: spacing.ml,
    paddingHorizontal: spacing.xl,
    boxShadow: shadows.search,
  },
  text: { flex: 1 },
});
