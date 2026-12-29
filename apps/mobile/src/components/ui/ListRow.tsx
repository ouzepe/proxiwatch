import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, spacing } from '@/theme';

import { Icon } from '../icons/Icon';
import { Text } from './Text';

type Props = {
  title: string;
  subtitle?: string;
  /** Élément à gauche (IconTile, badge…). */
  leading?: ReactNode;
  /** Élément à droite ; un chevron est affiché par défaut si la ligne est cliquable. */
  trailing?: ReactNode;
  onPress?: () => void;
  /** Couleur du titre et du chevron (ex. rouge pour « Supprimer mon compte »). */
  tint?: string;
  paddingY?: number;
  /** Aligne le contenu en haut (textes longs). */
  alignTop?: boolean;
  subtitleLineHeight?: number;
};

export function ListRow({
  title,
  subtitle,
  leading,
  trailing,
  onPress,
  tint = colors.text,
  paddingY = spacing.lg,
  alignTop,
  subtitleLineHeight,
}: Props) {
  const content = (
    <>
      {leading}
      <View style={[styles.texts, alignTop && { gap: spacing.xs }]}>
        <Text size="base" weight="semibold" color={tint}>
          {title}
        </Text>
        {subtitle && (
          <Text size={alignTop ? 'sm' : 'xs'} color={colors.textSecondary} lineHeight={subtitleLineHeight}>
            {subtitle}
          </Text>
        )}
      </View>
      {trailing ??
        (onPress && <Icon name="chevronRight" size={18} color={tint === colors.text ? colors.textSecondary : tint} />)}
    </>
  );

  const rowStyle = [styles.row, { paddingVertical: paddingY }, alignTop && styles.top];
  if (!onPress) return <View style={rowStyle}>{content}</View>;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
      style={({ pressed }) => [rowStyle, pressed && { opacity: 0.7 }]}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  top: { alignItems: 'flex-start' },
  texts: { flex: 1 },
});
