import type { NewsCategory } from '@proxiwatch/shared';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, radii, shadows, spacing } from '@/theme';

import { Icon } from '../icons/Icon';
import { Text, TILE_TONES } from '../ui';
import { NEWS_CATEGORIES } from './news-categories';

const ORDER: NewsCategory[] = ['security', 'traffic', 'event', 'weather', 'community'];

type Props = { value: NewsCategory; onChange: (value: NewsCategory) => void };

/** Grille de choix du type d'info (« De quoi s’agit-il ? »). */
export function CategoryPicker({ value, onChange }: Props) {
  return (
    <View style={styles.grid} accessibilityRole="radiogroup">
      {ORDER.map((c) => {
        const cat = NEWS_CATEGORIES[c];
        const tone = TILE_TONES[cat.tone];
        const selected = c === value;
        return (
          <Pressable
            key={c}
            onPress={() => onChange(c)}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            accessibilityLabel={cat.singular}
            style={({ pressed }) => [styles.cell, selected && styles.selected, pressed && { opacity: 0.85 }]}
          >
            <View style={[styles.tile, { backgroundColor: tone.bg }]}>
              <Icon name={cat.icon} size={22} color={tone.fg} strokeWidth={1.9} />
            </View>
            <Text size="xs" weight="semibold">
              {cat.singular}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.ml },
  cell: {
    width: '31%',
    flexGrow: 1,
    height: 88,
    borderRadius: radii.xl,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.surface,
    boxShadow: shadows.soft,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  selected: { borderColor: colors.primary, boxShadow: shadows.raised },
  tile: { width: 38, height: 38, borderRadius: radii.md, alignItems: 'center', justifyContent: 'center' },
});
