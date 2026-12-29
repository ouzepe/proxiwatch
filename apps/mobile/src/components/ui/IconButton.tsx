import type { ReactNode } from 'react';
import { Pressable, type StyleProp, type ViewStyle } from 'react-native';

import { colors, layout, shadows } from '@/theme';

import { Icon, type IconName } from '../icons/Icon';

type Props = {
  icon: IconName;
  onPress?: () => void;
  accessibilityLabel: string;
  size?: number;
  iconSize?: number;
  iconColor?: string;
  background?: string;
  shadow?: string | null;
  /** Élément superposé (pastille de notification…). */
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
};

/** Bouton rond blanc (retour, partager, notifications…). */
export function IconButton({
  icon,
  onPress,
  accessibilityLabel,
  size = layout.control.iconButton,
  iconSize = 20,
  iconColor = colors.text,
  background = colors.surface,
  shadow = shadows.button,
  children,
  style,
}: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={6}
      style={({ pressed }) => [
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: background,
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: shadow ?? undefined,
          opacity: pressed ? 0.8 : 1,
        },
        style,
      ]}
    >
      <Icon name={icon} size={iconSize} color={iconColor} strokeWidth={2} />
      {children}
    </Pressable>
  );
}
