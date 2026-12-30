import type { NewsItem } from '@proxiwatch/shared';
import { StyleSheet, View } from 'react-native';

import { colors, radii, spacing } from '@/theme';

import { Icon } from '../icons/Icon';
import { Text } from '../ui';
import { NEWS_CATEGORIES } from './news-categories';

/** Bandeau jaune de vigilance (verglas, canicule…) en haut du fil. */
export function WarningBanner({ item }: { item: NewsItem }) {
  const details = [item.source, item.periodLabel].filter(Boolean).join(' · ');
  return (
    <View style={styles.banner} accessible accessibilityLabel={`Vigilance : ${item.title}. ${details}`}>
      <View style={styles.icon}>
        <Icon name={NEWS_CATEGORIES[item.category].icon} size={22} color={colors.news.warningText} />
      </View>
      <View style={styles.texts}>
        <Text size="md" weight="semibold" color={colors.news.warningText}>
          {item.title}
        </Text>
        <Text size="xs" color={colors.news.warningSub}>
          {details}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    backgroundColor: colors.news.warningBg,
    borderRadius: radii['2xl'],
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xl,
  },
  icon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.news.warningIcon,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: { flex: 1, gap: 1 },
});
