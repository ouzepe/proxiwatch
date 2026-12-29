import { StyleSheet, View } from 'react-native';

import { colors, shadows, spacing } from '@/theme';

import { Text } from '../ui/Text';
import { Logo } from './Logo';

/** Logo + « ProxiWatch » + slogan (écran de connexion). */
export function BrandHeader() {
  return (
    <View style={styles.container}>
      <Logo size={96} shadow={shadows.logo} />
      <View style={styles.texts}>
        <Text brand weight="bold" size="7xl" letterSpacing={-0.4} color={colors.brandNavy} accessibilityRole="header">
          ProxiWatch
        </Text>
        <Text brand size="md" color={colors.textSecondary}>
          La sécurité à portée de pouce
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', gap: spacing.xl },
  texts: { alignItems: 'center', gap: spacing.xxs },
});
