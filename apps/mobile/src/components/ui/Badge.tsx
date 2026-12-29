import { StyleSheet, View } from 'react-native';

import { colors, radii, spacing } from '@/theme';

import { Icon, type IconName } from '../icons/Icon';
import { Text } from './Text';

type Tone = 'danger' | 'missing' | 'safe';

const TONES: Record<Tone, { bg: string; fg: string; dot: string }> = {
  danger: { bg: colors.dangerSoft, fg: colors.dangerText, dot: colors.danger },
  missing: { bg: colors.missingSoft, fg: colors.missingText, dot: colors.missing },
  safe: { bg: colors.safeSoft, fg: colors.safeText, dot: colors.safe },
};

type Props = {
  label: string;
  tone: Tone;
  withDot?: boolean;
  icon?: IconName;
  size?: 'sm' | 'md';
};

/** Étiquette arrondie : « Disparition », « Alerte en cours », « Compte vérifié »… */
export function Badge({ label, tone, withDot, icon, size = 'md' }: Props) {
  const t = TONES[tone];
  const small = size === 'sm';
  return (
    <View
      style={[
        styles.base,
        { backgroundColor: t.bg, paddingVertical: small ? 5 : spacing.sm, paddingHorizontal: small ? 9 : spacing.ml },
      ]}
    >
      {withDot && <View style={[styles.dot, { backgroundColor: t.dot }]} />}
      {icon && <Icon name={icon} size={14} color={t.fg} strokeWidth={2.6} />}
      <Text size={small ? 'xxs' : 'xs'} weight="semibold" color={t.fg}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, borderRadius: radii.pill, alignSelf: 'flex-start' },
  dot: { width: 7, height: 7, borderRadius: 3.5 },
});
