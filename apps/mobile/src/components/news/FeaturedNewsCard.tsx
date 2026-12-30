import type { NewsItem } from '@proxiwatch/shared';
import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { colors, radii, shadows, spacing } from '@/theme';
import { formatDistance } from '@/utils/format';

import { Icon } from '../icons/Icon';
import { Text } from '../ui';
import { MarketScene } from './MarketScene';
import { NEWS_CATEGORIES } from './news-categories';

type Props = { item: NewsItem };

/** Grande carte illustrée « À la une ». */
export function FeaturedNewsCard({ item }: Props) {
  const cat = NEWS_CATEGORIES[item.category];
  const where = item.distanceM === null ? 'Tout le secteur' : `À ${formatDistance(item.distanceM)}`;

  return (
    <View
      style={styles.card}
      accessible
      accessibilityLabel={`À la une, ${cat.singular} : ${item.title}. ${where}${item.periodLabel ? `, ${item.periodLabel}` : ''}`}
    >
      {item.photoUrl ? (
        <Image source={{ uri: item.photoUrl }} style={StyleSheet.absoluteFill} contentFit="cover" transition={200} />
      ) : (
        <MarketScene />
      )}
      <Svg
        width="100%"
        height={130}
        style={styles.scrim}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <Defs>
          <LinearGradient id="featuredScrim" x1="0" y1="1" x2="0" y2="0">
            <Stop offset="0" stopColor={colors.news.overlay} stopOpacity={1} />
            <Stop offset="1" stopColor={colors.news.overlay} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#featuredScrim)" />
      </Svg>

      <View style={styles.tags}>
        <View style={[styles.tag, { backgroundColor: colors.surface }]}>
          <Text size="xxs" weight="semibold">À la une</Text>
        </View>
        <View style={[styles.tag, { backgroundColor: colors.violetSoft }]}>
          <Text size="xxs" weight="semibold" color={colors.violet}>{cat.singular}</Text>
        </View>
      </View>

      <View style={styles.content}>
        <Text size="2xl" weight="semibold" color={colors.onDark} lineHeight={1.2}>
          {item.title}
        </Text>
        <View style={styles.meta}>
          <View style={styles.metaItem}>
            <Icon name="pin" size={14} color={colors.news.onImageMuted} strokeWidth={2.2} />
            <Text size="xs" color={colors.news.onImageMuted}>{where}</Text>
          </View>
          {item.periodLabel && (
            <View style={styles.metaItem}>
              <Icon name="calendar" size={14} color={colors.news.onImageMuted} strokeWidth={2.2} />
              <Text size="xs" color={colors.news.onImageMuted}>{item.periodLabel}</Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    height: 210,
    borderRadius: radii.sheet,
    overflow: 'hidden',
    backgroundColor: colors.news.scene.sky,
    boxShadow: shadows.featured,
  },
  scrim: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  tags: { position: 'absolute', left: spacing.xl, top: spacing.xl, flexDirection: 'row', gap: spacing.sm },
  tag: { paddingVertical: 5, paddingHorizontal: spacing.ml, borderRadius: radii.pill },
  content: { position: 'absolute', left: spacing['2xl'], right: spacing['2xl'], bottom: spacing.xl, gap: spacing.sm },
  meta: { flexDirection: 'row', gap: spacing.lg },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
});
