import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { useMissingReports } from '@/api/hooks/missing';
import { Icon } from '@/components/icons/Icon';
import { MissingCard } from '@/components/missing/MissingCard';
import { Screen, SegmentedControl, Text } from '@/components/ui';
import { useSettings } from '@/stores/settings';
import { colors, radii, spacing } from '@/theme';

type Scope = 'nearby' | 'all';

export default function MissingListScreen() {
  const radiusKm = useSettings((s) => s.radiusKm);
  const [scope, setScope] = useState<Scope>('nearby');
  const { data: reports, isPending } = useMissingReports(scope);

  return (
    <Screen withTabBar gap={spacing['2xl']}>
      <View style={styles.header}>
        <View style={styles.titles}>
          <Text size="5xl" weight="semibold" letterSpacing={-0.3} accessibilityRole="header">
            Disparitions
          </Text>
          <Text size="md" color={colors.textSecondary}>
            Annonces dans un rayon de {radiusKm} km
          </Text>
        </View>
        <Pressable
          onPress={() => router.push('/disparitions/signaler')}
          accessibilityRole="button"
          accessibilityLabel="Publier une annonce de disparition"
          style={({ pressed }) => [styles.publish, pressed && { opacity: 0.85 }]}
        >
          <Icon name="plus" size={20} color={colors.onPrimary} strokeWidth={2.2} />
          <Text size="md" weight="semibold" color={colors.onPrimary}>
            Publier
          </Text>
        </Pressable>
      </View>

      <SegmentedControl<Scope>
        options={[
          { value: 'nearby', label: 'À proximité' },
          { value: 'all', label: 'Toutes' },
        ]}
        value={scope}
        onChange={setScope}
      />

      <View style={styles.list}>
        {isPending ? (
          <ActivityIndicator color={colors.text} />
        ) : (
          reports?.map((r) => (
            <MissingCard
              key={r.id}
              report={r}
              onPress={() => router.push({ pathname: '/disparitions/[id]', params: { id: r.id } })}
            />
          ))
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  titles: { gap: spacing.xs, flexShrink: 1 },
  publish: {
    height: 46,
    paddingLeft: spacing.lg,
    paddingRight: spacing['2xl'],
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  list: { gap: spacing.lg },
});
