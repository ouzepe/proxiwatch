import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';

import { colors, spacing } from '@/theme';

import { Card, Text } from '../ui';

type Props = { label: string; onPress: () => void; children: ReactNode };

/** Petite carte de l'accueil (« Gardiens », « Autour de vous »). */
export function SummaryCard({ label, onPress, children }: Props) {
  return (
    <Card onPress={onPress} gap={spacing.ml} style={styles.card} accessibilityLabel={label}>
      <Text size="sm" color={colors.textSecondary}>
        {label}
      </Text>
      {children}
    </Card>
  );
}

const styles = StyleSheet.create({ card: { flex: 1 } });
