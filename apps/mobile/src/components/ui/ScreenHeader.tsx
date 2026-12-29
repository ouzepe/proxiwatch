import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, spacing, type FontSize } from '@/theme';

import { IconButton } from './IconButton';
import { Text } from './Text';

type Props = {
  title: string;
  subtitle?: string;
  /** Affiche le bouton retour (par défaut). */
  back?: boolean;
  onBack?: () => void;
  titleSize?: FontSize;
  right?: ReactNode;
};

/** En-tête d'écran secondaire : bouton retour + titre (+ action à droite). */
export function ScreenHeader({ title, subtitle, back = true, onBack, titleSize = '4xl', right }: Props) {
  return (
    <View style={styles.row}>
      {back && (
        <IconButton icon="chevronLeft" accessibilityLabel="Retour" onPress={onBack ?? (() => router.back())} />
      )}
      <View style={styles.titles}>
        <Text size={titleSize} weight="semibold" letterSpacing={-0.3} accessibilityRole="header">
          {title}
        </Text>
        {subtitle && (
          <Text size="sm" color={colors.textSecondary}>
            {subtitle}
          </Text>
        )}
      </View>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  titles: { flex: 1 },
});
