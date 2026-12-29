import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { BrandHeader } from '@/components/brand/BrandHeader';
import { AppVersion } from '@/components/profile/AppVersion';
import { Button, Input, OrDivider, Screen, Text } from '@/components/ui';
import { useSession } from '@/stores/session';
import { colors, radii, spacing } from '@/theme';

export default function SignInScreen() {
  const signIn = useSession((s) => s.signIn);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  return (
    <Screen paddingX={spacing['5xl']} contentStyle={styles.content}>
      <BrandHeader />

      <View style={styles.form}>
        <Input
          label="E-mail"
          icon="mail"
          placeholder="votre@email.com"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          textContentType="emailAddress"
        />
        <Input
          label="Mot de passe"
          icon="lock"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoComplete="current-password"
          textContentType="password"
        />
        <Pressable accessibilityRole="link" style={styles.forgot}>
          <Text size="sm" weight="semibold" color={colors.safeText}>
            Mot de passe oublié ?
          </Text>
        </Pressable>
        <Button label="Se connecter" size="xl" elevated onPress={signIn} style={styles.submit} />
      </View>

      <View style={styles.divider}>
        <OrDivider />
      </View>

      <Button
        label="Créer un compte"
        variant="secondary"
        icon="userPlus"
        size="lg"
        onPress={() => router.push('/inscription')}
        style={styles.signup}
      />

      <AppVersion />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: spacing['8xl'] * 2 },
  form: { marginTop: spacing['8xl'], gap: spacing['2xl'] },
  forgot: { alignSelf: 'flex-end', paddingVertical: spacing.xs },
  submit: { marginTop: spacing.md },
  divider: { marginTop: spacing['6xl'] },
  signup: { marginTop: spacing['6xl'], borderRadius: radii['2xl'] },
});
