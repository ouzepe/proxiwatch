import type { ReactNode } from 'react';
import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, radii, shadows, spacing } from '@/theme';

type Props = {
  children: ReactNode;
  onPress?: () => void;
  radius?: number;
  padding?: number;
  gap?: number;
  /** `translucent` : élément secondaire (ex. notification déjà lue). */
  variant?: 'default' | 'translucent';
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
};

export function Card({
  children,
  onPress,
  radius = radii.card,
  padding = spacing['2xl'],
  gap,
  variant = 'default',
  style,
  accessibilityLabel,
}: Props) {
  const base: ViewStyle = {
    backgroundColor: variant === 'translucent' ? colors.surfaceTranslucent : colors.surface,
    borderRadius: radius,
    padding,
    gap,
    boxShadow: variant === 'translucent' ? undefined : shadows.soft,
  };
  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        style={({ pressed }) => [base, pressed && { opacity: 0.85 }, style]}
      >
        {children}
      </Pressable>
    );
  }
  return <View style={[base, style]}>{children}</View>;
}
