import { Pressable, StyleSheet } from 'react-native';

import { colors, radii, spacing } from '@/theme';

import { Icon } from '../icons/Icon';
import { Text } from '../ui';

type Props = { muted: boolean; onToggle: () => void };

/** Bouton son de la publicité — coupé par défaut. */
export function SoundToggle({ muted, onToggle }: Props) {
  return (
    <Pressable
      onPress={onToggle}
      accessibilityRole="button"
      accessibilityLabel={muted ? 'Activer le son de la publicité' : 'Couper le son de la publicité'}
      accessibilityState={{ checked: !muted }}
      style={styles.button}
    >
      <Icon name={muted ? 'soundOff' : 'megaphone'} size={18} color={colors.onDark} />
      <Text size="xs" weight="semibold" color={colors.onDark}>
        {muted ? 'Son coupé' : 'Son activé'}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    position: 'absolute',
    right: 10,
    bottom: 12,
    height: 36,
    paddingLeft: spacing.ml,
    paddingRight: spacing.lg,
    borderRadius: radii.pill,
    backgroundColor: colors.ad.control,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
});
