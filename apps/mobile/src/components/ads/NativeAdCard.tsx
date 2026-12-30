import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { mockAd } from './ad-content';
import { useIsAlertActive } from '@/stores/alert';
import { colors, radii, shadows, spacing } from '@/theme';

import { Text } from '../ui';
import { AdScene } from './AdScene';
import { SoundToggle } from './SoundToggle';

/**
 * Encart publicitaire natif (vidéo, son coupé par défaut, badge « Publicité »).
 * Données factices pour l'instant : branché sur AdMob à l'étape h.
 * Règle métier : jamais affiché pendant une alerte active.
 */
export function NativeAdCard() {
  const alertActive = useIsAlertActive();
  const [muted, setMuted] = useState(true);
  if (alertActive) return null;

  return (
    <View style={styles.card} accessibilityLabel="Publicité" accessibilityRole="summary">
      <View>
        <AdScene captions={mockAd.captions} />
        <View style={styles.badge}>
          <Text size="micro" weight="semibold" color={colors.onDark}>
            Publicité
          </Text>
        </View>
        <SoundToggle muted={muted} onToggle={() => setMuted((m) => !m)} />
      </View>
      <View style={styles.footer}>
        <View style={styles.brandTile}>
          <Text size="xl" weight="bold" color={colors.ad.sky}>
            {mockAd.initial}
          </Text>
        </View>
        <View style={styles.advertiser}>
          <Text size="md" weight="semibold">
            {mockAd.advertiser}
          </Text>
          <Text size="xs" color={colors.textSecondary}>
            {mockAd.label}
          </Text>
        </View>
        <Pressable style={styles.cta} accessibilityRole="link" accessibilityLabel={mockAd.cta}>
          <Text size="sm" weight="semibold" color={colors.onPrimary}>
            {mockAd.cta}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.card,
    padding: spacing.ml,
    gap: spacing.ml,
    boxShadow: shadows.soft,
  },
  badge: {
    position: 'absolute',
    left: 10,
    top: 10,
    backgroundColor: colors.ad.badge,
    paddingVertical: 3,
    paddingHorizontal: 7,
    borderRadius: radii.sm,
  },
  footer: { flexDirection: 'row', alignItems: 'center', gap: spacing.ml, paddingHorizontal: spacing.xs, paddingBottom: spacing.xs },
  brandTile: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    backgroundColor: colors.ad.brand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  advertiser: { flex: 1 },
  cta: {
    height: 40,
    paddingHorizontal: spacing['2xl'],
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    justifyContent: 'center',
  },
});
