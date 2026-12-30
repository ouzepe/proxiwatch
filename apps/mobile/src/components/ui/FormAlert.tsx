import { StyleSheet, View } from 'react-native';

import { colors, radii, spacing } from '@/theme';

import { Icon } from '../icons/Icon';
import { Text } from './Text';

/** Message d'erreur général d'un formulaire (identifiants refusés, réseau…). */
export function FormAlert({ message }: { message: string }) {
  return (
    <View style={styles.box} accessibilityRole="alert" accessibilityLiveRegion="polite">
      <Icon name="shieldAlert" size={18} color={colors.dangerText} />
      <Text size="sm" weight="medium" color={colors.dangerText} lineHeight={1.35} style={styles.text}>
        {message}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    backgroundColor: colors.dangerSoft,
    borderRadius: radii.input,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xl,
  },
  text: { flex: 1 },
});
