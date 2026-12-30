import { Image } from 'expo-image';
import { View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, fontSizes, type FontSize } from '@/theme';

import { Text } from './Text';

export type AvatarTone = keyof typeof colors.avatar;

type Props = {
  initial: string;
  /** Photo de profil ; l'initiale s'affiche si absente. */
  uri?: string | null;
  tone?: AvatarTone;
  size?: number;
  /** Rayon personnalisé (avatar carré arrondi du profil) ; cercle par défaut. */
  radius?: number;
  borderWidth?: number;
  borderColor?: string;
  fontSize?: FontSize;
  shadow?: string;
  style?: StyleProp<ViewStyle>;
};

export function Avatar({
  initial,
  uri,
  tone = 'peach',
  size = 48,
  radius,
  borderWidth = 0,
  borderColor = colors.surface,
  fontSize = 'xl',
  shadow,
  style,
}: Props) {
  const c = colors.avatar[tone];
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no"
      style={[
        {
          width: size,
          height: size,
          borderRadius: radius ?? size / 2,
          backgroundColor: c.bg,
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth,
          borderColor,
          boxShadow: shadow,
          overflow: 'hidden',
        },
        style,
      ]}
    >
      {uri ? (
        <Image source={{ uri }} style={{ width: '100%', height: '100%' }} contentFit="cover" transition={150} />
      ) : (
      <Text size={fontSize} weight="semibold" color={c.fg} style={{ lineHeight: fontSizes[fontSize] * 1.2 }}>
        {initial}
      </Text>
      )}
    </View>
  );
}

/** Palette cyclique pour attribuer une couleur d'avatar stable à une liste. */
export const AVATAR_TONES: AvatarTone[] = ['peach', 'blue', 'lavender'];
export const avatarToneAt = (index: number): AvatarTone => AVATAR_TONES[index % AVATAR_TONES.length]!;
