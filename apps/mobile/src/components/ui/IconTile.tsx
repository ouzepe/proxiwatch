import { View } from 'react-native';

import { colors, radii } from '@/theme';

import { Icon, type IconName } from '../icons/Icon';

export type TileTone = 'neutral' | 'safe' | 'danger' | 'missing' | 'info' | 'violet';

export const TILE_TONES: Record<TileTone, { bg: string; fg: string }> = {
  neutral: { bg: colors.neutralSoft, fg: colors.text },
  safe: { bg: colors.safeSoft, fg: colors.safeText },
  danger: { bg: colors.dangerSoft, fg: colors.dangerText },
  missing: { bg: colors.missingSoft, fg: colors.missingIcon },
  info: { bg: colors.infoSoft, fg: colors.info },
  violet: { bg: colors.violetSoft, fg: colors.violet },
};

type Props = {
  icon: IconName;
  tone?: TileTone;
  size?: 40 | 44;
  iconColor?: string;
  strokeWidth?: number;
};

/** Pastille carrée arrondie contenant une icône (listes de réglages, notifications). */
export function IconTile({ icon, tone = 'neutral', size = 40, iconColor, strokeWidth = 1.9 }: Props) {
  const t = TILE_TONES[tone];
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size === 44 ? radii.lg : radii.tile,
        backgroundColor: t.bg,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Icon name={icon} size={size === 44 ? 22 : 20} color={iconColor ?? t.fg} strokeWidth={strokeWidth} />
    </View>
  );
}
