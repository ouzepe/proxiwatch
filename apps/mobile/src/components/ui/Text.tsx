import { Text as RNText, type TextProps, type TextStyle } from 'react-native';

import { colors, fonts, fontSizes, type FontSize, type FontWeight } from '@/theme';

type Props = TextProps & {
  size?: FontSize;
  weight?: FontWeight;
  color?: string;
  align?: TextStyle['textAlign'];
  /** Multiplicateur de hauteur de ligne (ex. 1.4 comme `line-height: 1.4`). */
  lineHeight?: number;
  letterSpacing?: number;
  /** Police de la marque (Poppins), pour « ProxiWatch ». */
  brand?: boolean;
  tabular?: boolean;
};

const brandFont: Record<FontWeight, string> = {
  regular: fonts.brandRegular,
  medium: fonts.brandRegular,
  semibold: fonts.brandBold,
  bold: fonts.brandBold,
};

export function Text({
  size = 'base',
  weight = 'regular',
  color = colors.text,
  align,
  lineHeight,
  letterSpacing,
  brand,
  tabular,
  style,
  ...rest
}: Props) {
  const fontSize = fontSizes[size];
  return (
    <RNText
      {...rest}
      style={[
        {
          fontFamily: brand ? brandFont[weight] : fonts[weight],
          fontSize,
          color,
          textAlign: align,
          letterSpacing,
          lineHeight: lineHeight ? Math.round(fontSize * lineHeight) : undefined,
          fontVariant: tabular ? ['tabular-nums'] : undefined,
        },
        style,
      ]}
    />
  );
}
