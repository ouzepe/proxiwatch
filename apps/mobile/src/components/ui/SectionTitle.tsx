import { colors, spacing } from '@/theme';

import { Text } from './Text';

/** Intertitre gris de section (« Paramètres personnels », « Aujourd’hui »…). */
export function SectionTitle({ children }: { children: string }) {
  return (
    <Text size="md" weight="semibold" color={colors.textSecondary} style={{ marginTop: spacing.ml }} accessibilityRole="header">
      {children}
    </Text>
  );
}
