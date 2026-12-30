import { EMERGENCY_NUMBERS } from '@proxiwatch/shared';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, Share, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useMissingReport, useReportSighting, useSetMissingStatus } from '@/api/hooks/missing';
import { InfoTile } from '@/components/missing/InfoTile';
import { missingTitle } from '@/components/missing/MissingCard';
import { PersonPhoto } from '@/components/missing/PhotoPlaceholder';
import { SearchZoneMap } from '@/components/missing/SearchZoneMap';
import { Badge, Button, ConfirmDialog, IconButton, Text } from '@/components/ui';
import { useLocation } from '@/stores/location';
import { colors, layout, radii, shadows, spacing } from '@/theme';
import { callEmergency } from '@/utils/emergency';
import { formatDayTime } from '@/utils/format';
import { errorMessage } from '@/utils/form-errors';

const HERO_HEIGHT = 300;

export default function MissingDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { data: report, isPending } = useMissingReport(id);
  const sighting = useReportSighting(id);
  const setStatus = useSetMissingStatus(id);
  const position = useLocation((s) => s.position);
  const [confirm, setConfirm] = useState<'seen' | 'found' | null>(null);

  if (isPending || !report) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.text} />
      </View>
    );
  }

  const title = missingTitle(report);

  const reportSeen = () =>
    sighting.mutate(position, {
      onSuccess: ({ message }) => Alert.alert('Merci', message),
      onError: (err) => Alert.alert('Signalement non envoyé', errorMessage(err)),
      onSettled: () => setConfirm(null),
    });

  const markFound = () =>
    setStatus.mutate('found', {
      onSuccess: () => Alert.alert('Bonne nouvelle', `L’annonce de ${report.firstName} est indiquée comme retrouvée.`),
      onError: (err) => Alert.alert('Annonce non modifiée', errorMessage(err)),
      onSettled: () => setConfirm(null),
    });
  const share = () => Share.share({ message: `Disparition : ${title}, vue pour la dernière fois ${report.lastSeenLabel}. Signalée sur ProxiWatch.` });

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ paddingBottom: insets.bottom + spacing['7xl'] }} showsVerticalScrollIndicator={false}>
      <View style={styles.hero}>
        <PersonPhoto uri={report.photoUrl} label={`Photo de ${report.firstName}`} size="hero" style={StyleSheet.absoluteFill} />
        <View style={[styles.heroActions, { top: insets.top + layout.screenPaddingTop }]}>
          <IconButton icon="chevronLeft" accessibilityLabel="Retour" shadow={shadows.raised} onPress={() => router.back()} />
          <IconButton icon="share" accessibilityLabel="Partager l’annonce" shadow={shadows.raised} onPress={share} />
        </View>
      </View>

      <View style={styles.sheet}>
        <View style={styles.block8}>
          <View style={styles.badges}>
            <Badge label="Disparition" tone="missing" />
            {report.status === 'searching' && <Badge label="Recherche en cours" tone="danger" withDot />}
            {report.status === 'found' && <Badge label="Retrouvée" tone="safe" icon="check" />}
          </View>
          <Text size="6xl" weight="bold" letterSpacing={-0.4} accessibilityRole="header">
            {title}
          </Text>
          <Text size="md" color={colors.textSecondary}>
            {report.physicalDescription}
          </Text>
        </View>

        <View style={styles.tiles}>
          <InfoTile label="Vue pour la dernière fois" value={formatDayTime(report.lastSeenAt)} />
          <InfoTile label="Lieu" value={report.lastSeenLabel} />
        </View>

        <View style={styles.block8}>
          <Text size="lg" weight="semibold" accessibilityRole="header">
            Description
          </Text>
          <Text size="md" color={colors.textBody} lineHeight={1.5}>
            {report.description}
          </Text>
        </View>

        <View style={styles.block8}>
          <Text size="lg" weight="semibold" accessibilityRole="header">
            Zone de recherche
          </Text>
          <SearchZoneMap center={report.lastSeenPosition} radiusKm={report.searchRadiusKm} />
        </View>

        <View style={styles.actions}>
          {report.mine ? (
            report.status === 'searching' && (
              <Button label="Personne retrouvée" icon="check" style={styles.action} onPress={() => setConfirm('found')} />
            )
          ) : (
            report.status === 'searching' && <Button label="Je l’ai vue" icon="eye" style={styles.action} onPress={() => setConfirm('seen')} />
          )}
          <Button
            label={`Appeler le ${EMERGENCY_NUMBERS.police}`}
            icon="phone"
            variant="secondary"
            style={styles.action}
            onPress={() => callEmergency(EMERGENCY_NUMBERS.police)}
          />
        </View>
      </View>

      <ConfirmDialog
        visible={confirm === 'seen'}
        title={`Vous avez vu ${report.firstName} ?`}
        message={
          position
            ? 'La personne qui a publié l’annonce sera prévenue, avec la distance entre votre position et le dernier lieu connu. En cas de danger, appelez le 17.'
            : 'La personne qui a publié l’annonce sera prévenue (votre position n’est pas disponible). En cas de danger, appelez le 17.'
        }
        confirmLabel="Prévenir"
        icon="eye"
        tone="default"
        pending={sighting.isPending}
        onConfirm={reportSeen}
        onCancel={() => setConfirm(null)}
      />
      <ConfirmDialog
        visible={confirm === 'found'}
        title={`${report.firstName} a été retrouvée ?`}
        message="L’annonce ne sera plus diffusée aux voisins."
        confirmLabel="Oui, retrouvée"
        icon="check"
        tone="default"
        pending={setStatus.isPending}
        onConfirm={markFound}
        onCancel={() => setConfirm(null)}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface },
  hero: { height: HERO_HEIGHT },
  heroActions: {
    position: 'absolute',
    left: layout.screenPaddingX,
    right: layout.screenPaddingX,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  sheet: {
    marginTop: -spacing['7xl'],
    backgroundColor: colors.surface,
    borderTopLeftRadius: radii.hero,
    borderTopRightRadius: radii.hero,
    paddingTop: spacing['5xl'],
    paddingHorizontal: layout.screenPaddingX,
    gap: spacing['3xl'],
  },
  block8: { gap: spacing.md },
  badges: { flexDirection: 'row', gap: spacing.md },
  tiles: { flexDirection: 'row', gap: spacing.lg },
  actions: { flexDirection: 'row', gap: spacing.ml, marginTop: spacing.xs },
  action: { flex: 1, paddingHorizontal: spacing.md },
});
