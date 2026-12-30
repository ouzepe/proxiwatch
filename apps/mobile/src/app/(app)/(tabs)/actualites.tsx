import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';

import { useNews, useToggleNewsSaved } from '@/api/hooks/news';
import { FeaturedNewsCard } from '@/components/news/FeaturedNewsCard';
import { LocationPill } from '@/components/news/LocationPill';
import { NEWS_FILTERS, newsFilterLabel, type NewsFilter } from '@/components/news/news-categories';
import { NewsCard } from '@/components/news/NewsCard';
import { ShareInfoCard } from '@/components/news/ShareInfoCard';
import { WarningBanner } from '@/components/news/WarningBanner';
import { Chip, IconButton, Screen, Text } from '@/components/ui';
import { useHasLocationPermission, useLocation } from '@/stores/location';
import { useSettings } from '@/stores/settings';
import { colors, layout, spacing } from '@/theme';
import { formatRelative } from '@/utils/format';

/** « Mardi 30 décembre ». */
function todayLabel(now = new Date()) {
  const label = now.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  return label.charAt(0).toUpperCase() + label.slice(1);
}

export default function NewsScreen() {
  const radiusKm = useSettings((s) => s.radiusKm);
  const locationGranted = useHasLocationPermission();
  const areaLabel = useLocation((s) => s.areaLabel);
  const { data: news = [], isPending, isFetching, refetch, dataUpdatedAt } = useNews(radiusKm);
  const [filter, setFilter] = useState<NewsFilter>('all');
  const setSaved = useToggleNewsSaved();

  const { warning, featured, items } = useMemo(() => {
    const warningItem = news.find((n) => n.isWarning) ?? null;
    const featuredItem = news.find((n) => n.featured) ?? null;
    const showWarning = filter === 'all' && warningItem !== null;
    const showFeatured = featuredItem !== null && (filter === 'all' || filter === featuredItem.category);
    return {
      warning: showWarning ? warningItem : null,
      featured: showFeatured ? featuredItem : null,
      items: news.filter(
        (n) =>
          !(showFeatured && n.id === featuredItem?.id) &&
          !(showWarning && n.id === warningItem?.id) &&
          (filter === 'all' || n.category === filter),
      ),
    };
  }, [news, filter]);

  const toggleSave = (id: string) => {
    const item = news.find((n) => n.id === id);
    if (item) setSaved.mutate({ id, saved: !item.saved });
  };

  const area = locationGranted ? (areaLabel ?? 'Localisation…') : 'Localisation désactivée';
  const updated = dataUpdatedAt ? `Mis à jour ${formatRelative(new Date(dataUpdatedAt).toISOString())}` : '';

  return (
    <Screen withTabBar>
      <View style={styles.header}>
        <View style={styles.titles}>
          <Text size="sm" weight="medium" color={colors.textSecondary}>
            {todayLabel()}
          </Text>
          <Text size="6xl" weight="bold" letterSpacing={-0.4} accessibilityRole="header">
            Actualités
          </Text>
        </View>
        <IconButton
          icon="refresh"
          size={48}
          iconSize={22}
          accessibilityLabel="Actualiser les actualités"
          onPress={() => refetch()}
        />
      </View>

      <View style={styles.locationRow}>
        <LocationPill area={area} radiusKm={radiusKm} onPress={() => router.push('/profil/preferences')} />
        <Text size="xs" color={colors.textSecondary}>
          {isFetching ? 'Mise à jour…' : updated}
        </Text>
      </View>

      {warning && (
        <View style={styles.block}>
          <WarningBanner item={warning} />
        </View>
      )}

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipsScroll}
        contentContainerStyle={styles.chips}
      >
        {NEWS_FILTERS.map((f) => (
          <Chip
            key={f}
            label={newsFilterLabel(f)}
            appearance="plain"
            selected={f === filter}
            onPress={() => setFilter(f)}
          />
        ))}
      </ScrollView>

      {isPending ? (
        <ActivityIndicator color={colors.text} style={styles.block} />
      ) : (
        <>
          {featured && (
            <View style={styles.section}>
              <Text size="xl" weight="semibold" accessibilityRole="header">
                À la une
              </Text>
              <FeaturedNewsCard item={featured} />
            </View>
          )}

          <View style={styles.section}>
            <Text size="xl" weight="semibold" accessibilityRole="header">
              Près de chez vous
            </Text>
            {items.length === 0 ? (
              <Text size="md" color={colors.textSecondary} align="center" style={styles.empty}>
                Rien de nouveau dans cette catégorie autour de vous.
              </Text>
            ) : (
              <View style={styles.list}>
                {items.map((n) => (
                  <NewsCard key={n.id} item={n} saved={n.saved} onToggleSave={() => toggleSave(n.id)} />
                ))}
              </View>
            )}
          </View>

          <View style={styles.block}>
            <ShareInfoCard onPress={() => router.push('/actualites/partager')} />
          </View>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  titles: { gap: spacing.xxs, flexShrink: 1 },
  locationRow: {
    marginTop: spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.ml,
  },
  block: { marginTop: spacing.xl },
  chipsScroll: { marginTop: spacing['2xl'], marginHorizontal: -layout.screenPaddingX, flexGrow: 0 },
  chips: { paddingHorizontal: layout.screenPaddingX, gap: spacing.md, paddingVertical: spacing.xxs },
  section: { marginTop: spacing['4xl'], gap: spacing.ml },
  list: { gap: spacing.ml },
  empty: { marginTop: spacing.md },
});
