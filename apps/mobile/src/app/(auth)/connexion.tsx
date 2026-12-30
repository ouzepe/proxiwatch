import { loginInputSchema } from '@proxiwatch/shared';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ApiError } from '@/api/client';
import { BrandHeader } from '@/components/brand/BrandHeader';
import { AppVersion } from '@/components/profile/AppVersion';
import { Button, FormAlert, Input, OrDivider, Screen, Text } from '@/components/ui';
import { useSession } from '@/stores/session';
import { colors, radii, spacing } from '@/theme';
import { apiFieldErrors, errorMessage, zodFieldErrors, type FieldErrors } from '@/utils/form-errors';

type Field = 'email' | 'password';

export default function SignInScreen() {
  const signIn = useSession((s) => s.signIn);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<FieldErrors<Field>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const change = (field: Field, setter: (v: string) => void) => (value: string) => {
    setter(value);
    setErrors((e) => ({ ...e, [field]: undefined }));
    setFormError(null);
  };

  /** L'accès à l'app n'est ouvert que si l'API valide les identifiants (la navigation suit la session). */
  const submit = async () => {
    if (submitting) return;
    setFormError(null);
    const parsed = loginInputSchema.safeParse({ email, password });
    if (!parsed.success) {
      setErrors(zodFieldErrors<Field>(parsed.error));
      return;
    }
    setErrors({});
    setSubmitting(true);
    try {
      await signIn(parsed.data);
    } catch (err) {
      if (err instanceof ApiError && err.code === 'validation_error') {
        const fields = apiFieldErrors<Field>(err);
        setErrors(fields);
        if (Object.keys(fields).length === 0) setFormError(errorMessage(err));
      }
      else setFormError(errorMessage(err));
      setPassword('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Screen paddingX={spacing['5xl']} contentStyle={styles.content}>
      <BrandHeader />

      <View style={styles.form}>
        <Input
          label="E-mail"
          icon="mail"
          placeholder="votre@email.com"
          value={email}
          onChangeText={change('email', setEmail)}
          error={errors.email}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          textContentType="emailAddress"
          returnKeyType="next"
        />
        <Input
          label="Mot de passe"
          icon="lock"
          value={password}
          onChangeText={change('password', setPassword)}
          error={errors.password}
          secureTextEntry
          autoComplete="current-password"
          textContentType="password"
          returnKeyType="go"
          onSubmitEditing={submit}
        />
        <Pressable
          accessibilityRole="link"
          style={styles.forgot}
          onPress={() => router.push({ pathname: '/mot-de-passe-oublie', params: { email } })}
        >
          <Text size="sm" weight="semibold" color={colors.safeText}>
            Mot de passe oublié ?
          </Text>
        </Pressable>
        {formError && <FormAlert message={formError} />}
        <Button
          label={submitting ? 'Connexion…' : 'Se connecter'}
          size="xl"
          elevated
          disabled={submitting}
          onPress={submit}
          style={styles.submit}
        />
        {__DEV__ && (
          <Text size="xs" color={colors.textSecondary} align="center">
            Compte de démo : lea.martin@email.com · ProxiWatch2026!
          </Text>
        )}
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
