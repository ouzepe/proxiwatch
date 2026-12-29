import { Pressable, StyleSheet, View } from 'react-native';

import { colors, layout, radii, spacing } from '@/theme';

import { Icon, type IconName } from '../icons/Icon';
import { Text } from './Text';

type Props = {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  icon?: IconName;
  /** Pastille de couleur avant le libellé (filtres de la carte). */
  dotColor?: string;
  /**
   * `outlined` : bordure grise quand non sélectionné (canaux SMS/e-mail, types d'alerte) ;
   * `plain` : fond blanc sans bordure (filtres de la carte).
   */
  appearance?: 'outlined' | 'plain';
};

export function Chip({ label, selected = false, onPress, icon, dotColor, appearance = 'outlined' }: Props) {
  const outlined = appearance === 'outlined';
  const fg = selected ? colors.onPrimary : outlined ? colors.textSecondary : colors.text;

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : 'text'}
      accessibilityState={{ selected }}
      style={({ pressed }) => [
        styles.base,
        { paddingHorizontal: outlined ? spacing.xl : spacing['2xl'] },
        selected ? styles.selected : outlined ? styles.outlined : styles.plain,
        outlined && styles.border,
        selected && outlined && { borderColor: colors.primary },
        pressed && { opacity: 0.85 },
      ]}
    >
      {dotColor && <View style={[styles.dot, { backgroundColor: dotColor }]} />}
      {icon && <Icon name={icon} size={16} color={fg} strokeWidth={2} />}
      <Text size="sm" weight={selected || outlined ? 'semibold' : 'medium'} color={fg}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    height: layout.control.chip,
    borderRadius: radii.pill,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  border: { borderWidth: 1.5, borderColor: colors.border },
  selected: { backgroundColor: colors.primary },
  outlined: { backgroundColor: colors.surface },
  plain: { backgroundColor: colors.surface, gap: spacing.md },
  dot: { width: 8, height: 8, borderRadius: 4 },
});
