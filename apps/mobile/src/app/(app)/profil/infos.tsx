import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ProfileAvatar } from '@/components/profile/ProfileAvatar';
import { Button, Input, Screen, ScreenHeader, Text } from '@/components/ui';
import { useSession } from '@/stores/session';
import { colors, spacing } from '@/theme';

export default function AccountInfoScreen() {
  const user = useSession((s) => s.user)!;
  const [fullName, setFullName] = useState(`${user.firstName} ${user.lastName}`);
  const [email, setEmail] = useState(user.email);
  const [phone, setPhone] = useState(user.phone);

  return (
    <Screen gap={spacing['3xl']}>
      <ScreenHeader title="Infos du compte" />
      <View style={styles.avatar}>
        <ProfileAvatar initial={user.firstName.charAt(0)} onChangePhoto={() => {}} />
      </View>
      <View style={styles.form}>
        <Input label="Nom complet" icon="user" value={fullName} onChangeText={setFullName} autoComplete="name" />
        <Input
          label="Adresse e-mail"
          icon="mail"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
        />
        <Input label="Numéro de téléphone" icon="phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" autoComplete="tel" />
        <Text size="sm" color={colors.textSecondary} lineHeight={1.4}>
          Votre numéro sert à vous joindre en cas d’alerte. Il n’est jamais visible par les autres utilisateurs.
        </Text>
      </View>
      <Button label="Enregistrer" size="xl" elevated onPress={() => router.back()} style={styles.save} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  avatar: { alignItems: 'center', marginTop: spacing.sm },
  form: { gap: spacing['2xl'], marginTop: spacing.sm },
  save: { marginTop: 'auto' },
});
