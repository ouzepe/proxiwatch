import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, radii, shadows, spacing } from '@/theme';

import { Icon, type IconName } from '../icons/Icon';
import { Text } from './Text';

type Variant =
  | 'primary' // fond foncé
  | 'secondary' // fond blanc, bordure grise
  | 'danger' // fond rouge (Diffuser l'annonce)
  | 'dangerOutline' // fond blanc, bordure rouge (Appeler le 112 sur la carte)
  | 'dangerSoft' // fond rose (Se déconnecter)
  | 'light' // fond blanc sur écran rouge (Je suis en sécurité)
  | 'outlineLight' // bordure blanche sur écran rouge (Appeler le 112)
  | 'dashed'; // bordure pointillée (Ajouter un gardien)

type Size = 'md' | 'lg' | 'xl';

type Props = {
  label: string;
  onPress?: () => void;
  variant?: Variant;
  size?: Size;
  icon?: IconName;
  /** Ombre portée (boutons d'action principaux des formulaires). */
  elevated?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityHint?: string;
};

const SIZES: Record<Size, { height: number; radius: number; font: 'base' | 'lg' }> = {
  md: { height: 52, radius: radii.input, font: 'base' },
  lg: { height: 56, radius: radii.xl, font: 'base' },
  xl: { height: 58, radius: radii['2xl'], font: 'lg' },
};

const VARIANTS: Record<Variant, { container: ViewStyle; text: string; shadow?: string }> = {
  primary: { container: { backgroundColor: colors.primary }, text: colors.onPrimary, shadow: shadows.primaryButton },
  secondary: {
    container: { backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.border },
    text: colors.text,
  },
  danger: { container: { backgroundColor: colors.dangerStrong }, text: colors.onDark, shadow: shadows.dangerButton },
  dangerOutline: {
    container: { backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.danger },
    text: colors.dangerText,
  },
  dangerSoft: { container: { backgroundColor: colors.dangerSoft }, text: colors.dangerText },
  light: { container: { backgroundColor: colors.surface }, text: colors.dangerDeep },
  outlineLight: {
    container: { backgroundColor: colors.transparent, borderWidth: 1.5, borderColor: colors.alertOverlay.outline },
    text: colors.onDark,
  },
  dashed: {
    container: { backgroundColor: colors.transparent, borderWidth: 1.5, borderColor: colors.borderDashed, borderStyle: 'dashed' },
    text: colors.text,
  },
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'lg',
  icon,
  elevated = false,
  disabled = false,
  style,
  accessibilityHint,
}: Props) {
  const s = SIZES[size];
  const v = VARIANTS[variant];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.base,
        { height: s.height, borderRadius: s.radius },
        v.container,
        elevated && v.shadow ? { boxShadow: v.shadow } : null,
        (pressed || disabled) && { opacity: disabled ? 0.5 : 0.85 },
        style,
      ]}
    >
      <View style={styles.content}>
        {icon && <Icon name={icon} size={20} color={v.text} strokeWidth={2} />}
        <Text size={s.font} weight="semibold" color={v.text}>
          {label}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing['2xl'] },
  content: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
});
