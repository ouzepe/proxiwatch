import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Share } from 'react-native';

import { api } from '@/api/endpoints';
import { ListGroup, ListRow, IconTile, Screen, ScreenHeader, SectionTitle, Text, Toggle } from '@/components/ui';
import { Icon } from '@/components/icons/Icon';
import { useSettings } from '@/stores/settings';
import { colors, spacing } from '@/theme';
import { authenticate, biometricsAvailable } from '@/utils/biometrics';
import { errorMessage } from '@/utils/form-errors';

export default function SecurityScreen() {
  const settings = useSettings();
  const [exporting, setExporting] = useState(false);

  /** Activer Face ID : on vérifie d'abord qu'il est disponible et que c'est bien le propriétaire. */
  const toggleBiometric = async (enabled: boolean) => {
    if (!enabled) {
      settings.update({ biometricUnlock: false });
      return;
    }
    if (!(await biometricsAvailable())) {
      Alert.alert('Face ID indisponible', 'Configurez Face ID (ou l’empreinte) dans les réglages de votre téléphone, puis réessayez.');
      return;
    }
    if (await authenticate('Activer le déverrouillage par Face ID')) settings.update({ biometricUnlock: true });
  };

  /** Récupère toutes les données du compte (JSON) et propose de les partager ou de les enregistrer. */
  const exportData = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      const data = await api.account.exportData();
      await Share.share({ title: 'Mes données ProxiWatch', message: JSON.stringify(data, null, 2) });
    } catch (err) {
      Alert.alert('Export impossible', errorMessage(err));
    } finally {
      setExporting(false);
    }
  };

  return (
    <Screen gap={spacing.xl}>
      <ScreenHeader title="Sécurité et confidentialité" titleSize="3xl" />

      <SectionTitle>Accès au compte</SectionTitle>
      <ListGroup>
        <ListRow title="Changer le mot de passe" leading={<IconTile icon="lock" />} paddingY={spacing.xl} onPress={() => router.push('/profil/mot-de-passe')} />
        <ListRow
          title="Face ID"
          subtitle="Ouvrir l’app sans mot de passe"
          leading={<IconTile icon="faceId" />}
          paddingY={spacing.xl}
          trailing={
            <Toggle
              value={settings.biometricUnlock}
              onValueChange={(v) => void toggleBiometric(v)}
              accessibilityLabel="Face ID"
            />
          }
        />
      </ListGroup>

      <SectionTitle>Alerte et position</SectionTitle>
      <ListGroup>
        <ListRow
          title="Partage de position"
          subtitle="Uniquement pendant une alerte"
          leading={<IconTile icon="pin" tone="safe" />}
          paddingY={spacing.xl}
          trailing={
            <Toggle
              value={settings.locationSharing}
              onValueChange={(v) => settings.update({ locationSharing: v })}
              accessibilityLabel="Partage de position"
            />
          }
        />
        <ListRow
          title="SOS silencieux"
          subtitle="Sans son ni vibration"
          leading={<IconTile icon="soundOff" tone="danger" />}
          paddingY={spacing.xl}
          trailing={
            <Toggle
              value={settings.silentSos}
              onValueChange={(v) => settings.update({ silentSos: v })}
              accessibilityLabel="SOS silencieux"
            />
          }
        />
      </ListGroup>
      <Text size="sm" color={colors.textSecondary} lineHeight={1.45} style={{ paddingHorizontal: spacing.xs }}>
        Votre position n’est jamais visible en dehors d’une alerte. Elle est effacée 48 h après la fin du signalement.
      </Text>

      <SectionTitle>Données personnelles</SectionTitle>
      <ListGroup>
        <ListRow
          title={exporting ? 'Préparation de vos données…' : 'Télécharger mes données'}
          leading={<IconTile icon="download" />}
          paddingY={spacing.xl}
          onPress={exportData}
        />
        <ListRow
          title="Supprimer mon compte"
          tint={colors.dangerText}
          leading={<IconTile icon="trash" tone="danger" />}
          paddingY={spacing.xl}
          trailing={<Icon name="chevronRight" size={18} color={colors.dangerText} />}
          onPress={() => router.push('/profil/supprimer')}
        />
      </ListGroup>
    </Screen>
  );
}
