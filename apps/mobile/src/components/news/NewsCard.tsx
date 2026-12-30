import type { NewsItem } from '@proxiwatch/shared';
import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, radii, spacing } from '@/theme';
import { formatDistance, formatRelative } from '@/utils/format';

import { Icon } from '../icons/Icon';
import { Card, Text, TILE_TONES } from '../ui';
import { NEWS_CATEGORIES } from './news-categories';

type Props = { item: NewsItem; saved: boolean; onToggleSave: () => void };

/** Ligne du fil « Près de chez vous ». */
export function NewsCard({ item, saved, onToggleSave }: Props) {
  const cat = NEWS_CATEGORIES[item.category];
  const tone = TILE_TONES[cat.tone];
  const where = item.distanceM === null ? 'Tout le secteur' : formatDistance(item.distanceM);

  return (
    <Card padding={spacing.lg} radius={radii['3xl']} style={styles.card}>
      <View style={[styles.thumb, { backgroundColor: tone.bg }]}>
        {item.photoUrl ? (
          <Image source={{ uri: item.photoUrl }} style={styles.photo} contentFit="cover" transition={150} accessibilityIgnoresInvertColors />
        ) : (
          <Icon name={cat.icon} size={28} color={tone.fg} strokeWidth={1.9} />
        )}
      </View>
      <View style={styles.body}>
        <Text size="xxs" weight="semibold" color={tone.fg}>
          {cat.singular}
          <Text size="xxs" weight="medium" color={colors.textSecondary}>
            {` · ${formatRelative(item.publishedAt)}`}
          </Text>
        </Text>
        <Text size="md" weight="semibold" lineHeight={1.3}>
          {item.title}
        </Text>
        <View style={styles.meta}>
          <Icon name="pin" size={13} color={colors.textSecondary} strokeWidth={2.2} />
          <Text size="xs" color={colors.textSecondary} numberOfLines={1} style={styles.metaText}>
            {where} · {item.source}
          </Text>
        </View>
      </View>
      <Pressable
        onPress={onToggleSave}
        accessibilityRole="button"
        accessibilityLabel={saved ? 'Retirer des actualités enregistrées' : 'Enregistrer cette actualité'}
        accessibilityState={{ selected: saved }}
        hitSlop={4}
        style={({ pressed }) => [styles.save, pressed && { opacity: 0.8 }]}
      >
        <Icon name={saved ? 'bookmarkFilled' : 'bookmark'} size={18} color={saved ? colors.text : colors.textBody} />
      </Pressable>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  thumb: { width: 64, height: 64, borderRadius: radii.xl, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  photo: { width: '100%', height: '100%' },
  body: { flex: 1, minWidth: 0, gap: 3 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  metaText: { flexShrink: 1 },
  save: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.news.bookmarkBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
