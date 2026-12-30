import { Pressable, StyleSheet, View } from 'react-native';

import { colors, radii, spacing } from '@/theme';

import { Text } from '../ui';

/** Encart « Vous avez vu quelque chose ? » en bas du fil. */
export function ShareInfoCard({ onPress }: { onPress: () => void }) {
  return (
    <View style={styles.card}>
      <View style={styles.texts}>
        <Text size="base" weight="semibold" color={colors.onDark}>
          Vous avez vu quelque chose ?
        </Text>
        <Text size="xs" color={colors.news.shareSub}>
          Partagez une info utile avec vos voisins.
        </Text>
      </View>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel="Partager une information avec vos voisins"
        style={({ pressed }) => [styles.button, pressed && { opacity: 0.85 }]}
      >
        <Text size="sm" weight="semibold">
          Partager
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.primary,
    borderRadius: radii['3xl'],
    padding: spacing['2xl'],
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  texts: { flex: 1, gap: spacing.xxs },
  button: {
    height: 42,
    paddingHorizontal: spacing['2xl'],
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
