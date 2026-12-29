import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Logo } from '@/components/brand/Logo';
import { Button, Checkbox, IconButton, Input, Screen, Text } from '@/components/ui';
import { useSession } from '@/stores/session';
import { colors, shadows, spacing } from '@/theme';

export default function SignUpScreen() {
  const signIn = useSession((s) => s.signIn);
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', phone: '', password: '' });
  const [accepted, setAccepted] = useState(true);
  const set = (key: keyof typeof form) => (v: string) => setForm((f) => ({ ...f, [key]: v }));

  return (
    <Screen paddingX={spacing['5xl']}>
      <IconButton icon="chevronLeft" accessibilityLabel="Retour" onPress={() => router.back()} />
      <View style={styles.logo}>
        <Logo size={80} shadow={shadows.logoSmall} />
      </View>
      <Text size="6xl" weight="bold" letterSpacing={-0.4} align="center" style={styles.title} accessibilityRole="header">
        Créer un compte
      </Text>
      <Text size="md" color={colors.textSecondary} align="center" style={styles.subtitle}>
        Rejoignez la communauté de votre quartier.
      </Text>

      <View style={styles.form}>
        <View style={styles.row}>
          <View style={styles.half}>
            <Input label="Prénom" placeholder="Léa" value={form.firstName} onChangeText={set('firstName')} autoComplete="given-name" />
          </View>
          <View style={styles.half}>
            <Input label="Nom" placeholder="Martin" value={form.lastName} onChangeText={set('lastName')} autoComplete="family-name" />
          </View>
        </View>
        <Input
          label="E-mail"
          icon="mail"
          placeholder="votre@email.com"
          value={form.email}
          onChangeText={set('email')}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
        />
        <Input label="Téléphone" icon="phone" placeholder="06 00 00 00 00" value={form.phone} onChangeText={set('phone')} keyboardType="phone-pad" autoComplete="tel" />
        <Input
          label="Mot de passe"
          icon="lock"
          placeholder="8 caractères minimum"
          value={form.password}
          onChangeText={set('password')}
          secureTextEntry
          autoComplete="new-password"
          textContentType="newPassword"
        />
        <Checkbox checked={accepted} onChange={setAccepted} accessibilityLabel="J’accepte les conditions d’utilisation et la politique de confidentialité">
          <Text size="sm" color={colors.textSecondary} lineHeight={1.4}>
            J’accepte les{' '}
            <Text size="sm" weight="semibold" color={colors.safeText} onPress={() => router.push('/conditions')}>
              conditions d’utilisation
            </Text>{' '}
            et la politique de confidentialité.
          </Text>
        </Checkbox>
        <Button label="Créer mon compte" size="xl" elevated disabled={!accepted} onPress={signIn} style={styles.submit} />
      </View>

      <Text size="md" color={colors.textSecondary} align="center" style={styles.footer}>
        Déjà membre ?{' '}
        <Text size="md" weight="semibold" color={colors.safeText} onPress={() => router.back()}>
          Se connecter
        </Text>
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  logo: { alignSelf: 'center', marginTop: -spacing.md },
  title: { marginTop: spacing.xl },
  subtitle: { marginTop: spacing.sm },
  form: { marginTop: spacing['6xl'], gap: spacing['2xl'] },
  row: { flexDirection: 'row', gap: spacing.lg },
  half: { flex: 1 },
  submit: { marginTop: spacing.xs },
  footer: { marginTop: 'auto', paddingTop: spacing['5xl'] },
});
