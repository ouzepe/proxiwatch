import { EMERGENCY_NUMBERS, type NewsCategory } from '@proxiwatch/shared';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useShareNews } from '@/api/hooks/news';
import { Icon } from '@/components/icons/Icon';
import { PhotoPickerButton } from '@/components/missing/PhotoPickerButton';
import { CategoryPicker } from '@/components/news/CategoryPicker';
import { Button, Card, IconTile, Input, Screen, ScreenHeader, Text, Toggle } from '@/components/ui';
import { useHasLocationPermission, useLocation } from '@/stores/location';
import { useSettings } from '@/stores/settings';
import { colors, spacing } from '@/theme';

const TITLE_MIN = 3;
const TITLE_MAX = 80;

export default function ShareNewsScreen() {
  const radiusKm = useSettings((s) => s.radiusKm);
  const locationGranted = useHasLocationPermission();
  const position = useLocation((s) => s.position);
  const areaLabel = useLocation((s) => s.areaLabel);
  const share = useShareNews();

  const [category, setCategory] = useState<NewsCategory>('security');
  const [title, setTitle] = useState('');
  const [details, setDetails] = useState('');
  const [photo, setPhoto] = useState<string | null>(null);
  const [anonymous, setAnonymous] = useState(false);

  const canPublish = title.trim().length >= TITLE_MIN && !share.isPending;

  const pickPhoto = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8, allowsEditing: true });
    if (!result.canceled) setPhoto(result.assets[0]?.uri ?? null);
  };

  const publish = () => {
    if (!canPublish) return;
    share.mutate(
      {
        category,
        title,
        summary: details || null,
        position: locationGranted ? position : null,
        photoUrl: photo,
        anonymous,
      },
      { onSuccess: () => router.back() },
    );
  };

  return (
    <Screen gap={spacing['3xl']}>
      <ScreenHeader
        title="Partager une info"
        subtitle={`Visible par vos voisins à moins de ${radiusKm} km`}
        titleSize="3xl"
      />

      <View style={styles.field}>
        <Text size="sm" weight="semibold" accessibilityRole="header">
          De quoi s’agit-il ?
        </Text>
        <CategoryPicker value={category} onChange={setCategory} />
      </View>

      <Input
        label="Titre"
        placeholder="Ex. : Lampadaire en panne rue de Rivoli"
        density="compact"
        maxLength={TITLE_MAX}
        value={title}
        onChangeText={setTitle}
        returnKeyType="next"
      />
      <Input
        label="Détails (facultatif)"
        placeholder="Ce que vous avez vu, quand, conseils pour les voisins…"
        density="compact"
        multiline
        numberOfLines={3}
        maxLength={400}
        value={details}
        onChangeText={setDetails}
      />

      <View style={styles.field}>
        <Text size="sm" weight="semibold">
          Lieu
        </Text>
        <Card padding={spacing.lg} radius={18} style={styles.row}>
          <IconTile icon="pin" tone={locationGranted ? 'safe' : 'neutral'} />
          <View style={styles.rowText}>
            <Text size="base" weight="semibold">
              {locationGranted ? 'Ma position actuelle' : 'Localisation désactivée'}
            </Text>
            <Text size="xs" color={colors.textSecondary}>
              {locationGranted ? (areaLabel ?? 'Localisation…') : 'L’info sera rattachée à votre secteur'}
            </Text>
          </View>
        </Card>
      </View>

      <PhotoPickerButton uri={photo} onPress={pickPhoto} />

      <Card padding={spacing.lg} radius={18} style={styles.row}>
        <View style={styles.rowText}>
          <Text size="base" weight="semibold">
            Publier anonymement
          </Text>
          <Text size="xs" color={colors.textSecondary}>
            Votre nom n’apparaîtra pas
          </Text>
        </View>
        <Toggle value={anonymous} onValueChange={setAnonymous} accessibilityLabel="Publier anonymement" />
      </Card>

      <View style={styles.footer}>
        <View style={styles.note}>
          <Icon name="shieldAlert" size={16} color={colors.textSecondary} />
          <Text size="xs" color={colors.textSecondary} lineHeight={1.4} style={styles.noteText}>
            Une info fausse ou malveillante peut être signalée et retirée. En cas de danger immédiat, utilisez le SOS ou
            appelez le {EMERGENCY_NUMBERS.europe}.
          </Text>
        </View>
        {share.isError && (
          <Text size="xs" color={colors.dangerText} align="center">
            L’info n’a pas pu être publiée. Réessayez.
          </Text>
        )}
        <Button
          label={share.isPending ? 'Publication…' : 'Publier l’info'}
          size="xl"
          elevated
          disabled={!canPublish}
          onPress={publish}
          accessibilityHint={canPublish ? undefined : `Le titre doit contenir au moins ${TITLE_MIN} caractères`}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  field: { gap: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  rowText: { flex: 1, gap: spacing.xxs },
  footer: { marginTop: 'auto', gap: spacing.ml },
  note: { flexDirection: 'row', gap: spacing.md },
  noteText: { flex: 1 },
});
