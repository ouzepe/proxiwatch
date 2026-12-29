import { Pressable, StyleSheet, View } from 'react-native';

import { colors, radii, shadows, spacing } from '@/theme';

import { Icon } from '../icons/Icon';
import { Text } from '../ui';

/** Bandeau affiché sur la carte quand la localisation est refusée (carte centrée sur Paris). */
export function LocationBanner({ onEnable }: { onEnable: () => void }) {
  return (
    <View style={styles.banner}>
      <Icon name="pin" size={18} color={colors.dangerText} />
      <Text size="sm" color={colors.text} style={styles.text}>
        Localisation désactivée · carte centrée sur Paris
      </Text>
      <Pressable onPress={onEnable} accessibilityRole="button" hitSlop={8}>
        <Text size="sm" weight="semibold" color={colors.safeText}>
          Activer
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
