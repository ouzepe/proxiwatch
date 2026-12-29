import { ListGroup, ListRow, IconTile, Screen, ScreenHeader, SectionTitle, Text, Toggle } from '@/components/ui';
import { Icon } from '@/components/icons/Icon';
import { useSettings } from '@/stores/settings';
import { colors, spacing } from '@/theme';

export default function SecurityScreen() {
  const settings = useSettings();

  return (
    <Screen gap={spacing.xl}>
      <ScreenHeader title="Sécurité et confidentialité" titleSize="3xl" />

      <SectionTitle>Accès au compte</SectionTitle>
      <ListGroup>
        <ListRow title="Changer le mot de passe" leading={<IconTile icon="lock" />} paddingY={spacing.xl} onPress={() => {}} />
        <ListRow
          title="Face ID"
          subtitle="Ouvrir l’app sans mot de passe"
          leading={<IconTile icon="faceId" />}
          paddingY={spacing.xl}
          trailing={
            <Toggle
              value={settings.biometricUnlock}
              onValueChange={(v) => settings.update({ biometricUnlock: v })}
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
        <ListRow title="Télécharger mes données" leading={<IconTile icon="download" />} paddingY={spacing.xl} onPress={() => {}} />
        <ListRow
          title="Supprimer mon compte"
          tint={colors.dangerText}
          leading={<IconTile icon="trash" tone="danger" />}
          paddingY={spacing.xl}
          trailing={<Icon name="chevronRight" size={18} color={colors.dangerText} />}
          onPress={() => {}}
        />
      </ListGroup>
    </Screen>
  );
}
