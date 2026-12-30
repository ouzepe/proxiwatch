import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { useGuardians } from '@/api/hooks/guardians';
import { ProfileAvatar } from '@/components/profile/ProfileAvatar';
import { AppVersion } from '@/components/profile/AppVersion';
import { Badge, Button, IconButton, IconTile, ListGroup, ListRow, Screen, SectionTitle, Text } from '@/components/ui';
import { useChangeAvatar } from '@/hooks/useChangeAvatar';
import { useSession } from '@/stores/session';
import { layout, spacing } from '@/theme';

export default function ProfileScreen() {
  const avatar = useChangeAvatar();
  const { user, signOut } = useSession();
  const { data: guardians = [] } = useGuardians();
  if (!user) return null;

  return (
    <Screen gap={spacing.lg}>
      <IconButton icon="chevronLeft" accessibilityLabel="Retour" onPress={() => router.back()} />

      <View style={styles.identity}>
        <ProfileAvatar initial={user.firstName.charAt(0)} uri={user.avatarUrl} onChangePhoto={avatar.change} />
        <Text size="3xl" weight="semibold" style={styles.name} accessibilityRole="header">
          {user.firstName} {user.lastName}
        </Text>
        {user.verified && <Badge label="Compte vérifié" tone="safe" icon="check" />}
      </View>

      <SectionTitle>Paramètres personnels</SectionTitle>
      <ListGroup paddingX={spacing.xl}>
        <ListRow
          title="Informations du compte"
          subtitle="Nom, e-mail, téléphone"
          leading={<IconTile icon="user" tone="info" />}
          onPress={() => router.push('/profil/infos')}
        />
        <ListRow
          title="Préférences d’alerte"
          subtitle="Notifications, SMS, rayon"
          leading={<IconTile icon="bell" tone="missing" />}
          onPress={() => router.push('/profil/preferences')}
        />
        <ListRow
          title="Mes gardiens"
          subtitle={`${guardians.length} proches prévenus en cas d’alerte`}
          leading={<IconTile icon="users" tone="safe" />}
          onPress={() => router.navigate('/gardiens')}
        />
      </ListGroup>

      <SectionTitle>Application et sécurité</SectionTitle>
      <ListGroup paddingX={spacing.xl}>
        <ListRow
          title="Sécurité et confidentialité"
          subtitle="Mot de passe, Face ID, position"
          leading={<IconTile icon="lock" tone="neutral" />}
          onPress={() => router.push('/profil/securite')}
        />
        <ListRow
          title="Conditions et mentions"
          subtitle="Règles d’utilisation"
          leading={<IconTile icon="document" tone="violet" />}
          onPress={() => router.push('/conditions')}
        />
      </ListGroup>

      <Button label="Se déconnecter" variant="dangerSoft" icon="logout" size="lg" onPress={signOut} style={styles.logout} />
      <AppVersion />
    </Screen>
  );
}

const styles = StyleSheet.create({
  identity: { alignItems: 'center', gap: spacing.sm, marginTop: -spacing['5xl'] },
  name: { marginTop: spacing.md },
  logout: { marginTop: spacing.sm, height: layout.control.inputCompact },
});
