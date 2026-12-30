import { forgotPasswordSchema, resetPasswordSchema } from '@proxiwatch/shared';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ApiError } from '@/api/client';
import { api } from '@/api/endpoints';
import { Button, FormAlert, IconButton, Input, Screen, Text } from '@/components/ui';
import { useSession } from '@/stores/session';
import { colors, spacing } from '@/theme';
import { apiFieldErrors, errorMessage, zodFieldErrors, type FieldErrors } from '@/utils/form-errors';

type Field = 'email' | 'code' | 'password';

/**
 * Mot de passe oublié, en deux étapes :
 * 1. l'e-mail → l'API envoie un code à 6 chiffres ;
 * 2. le code + le nouveau mot de passe → la session s'ouvre directement.
 */
export default function ForgotPasswordScreen() {
  const params = useLocalSearchParams<{ email?: string }>();
  const resetPassword = useSession((s) => s.resetPassword);
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [form, setForm] = useState<Record<Field, string>>({ email: params.email ?? '', code: '', password: '' });
  const [errors, setErrors] = useState<FieldErrors<Field>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const set = (key: Field) => (value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
    setFormError(null);
  };

  const fail = (err: unknown) => {
    if (err instanceof ApiError && (err.code === 'wrong_code' || err.code === 'invalid_code' || err.code === 'too_many_attempts')) {
      setErrors({ code: err.message });
    } else if (err instanceof ApiError && Object.keys(err.fieldErrors).length) setErrors(apiFieldErrors<Field>(err));
    else setFormError(errorMessage(err));
  };

  const sendCode = async () => {
    if (busy) return;
    const parsed = forgotPasswordSchema.safeParse({ email: form.email });
    if (!parsed.success) {
      setErrors(zodFieldErrors<Field>(parsed.error));
      return;
    }
    setBusy(true);
    try {
      const { message } = await api.auth.forgotPassword(parsed.data.email);
      setInfo(message);
      setStep('code');
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
    }
  };

  const reset = async () => {
    if (busy) return;
    const parsed = resetPasswordSchema.safeParse(form);
    if (!parsed.success) {
      setErrors(zodFieldErrors<Field>(parsed.error));
      return;
    }
    setBusy(true);
    try {
      await resetPassword(parsed.data);
    } catch (err) {
      fail(err);
      setBusy(false);
    }
  };

  return (
    <Screen paddingX={spacing['5xl']}>
      <IconButton icon="chevronLeft" accessibilityLabel="Retour" onPress={() => (step === 'code' ? setStep('email') : router.back())} />
      <Text size="6xl" weight="bold" letterSpacing={-0.4} style={styles.title} accessibilityRole="header">
        Mot de passe oublié
      </Text>
      <Text size="md" color={colors.textSecondary} lineHeight={1.45} style={styles.subtitle}>
        {step === 'email'
          ? 'Indiquez l’adresse e-mail de votre compte : nous vous envoyons un code pour choisir un nouveau mot de passe.'
          : (info ?? 'Saisissez le code reçu par e-mail et votre nouveau mot de passe.')}
      </Text>

      <View style={styles.form}>
        {step === 'email' ? (
          <Input
            label="E-mail"
            icon="mail"
            placeholder="votre@email.com"
            value={form.email}
            onChangeText={set('email')}
            error={errors.email}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            textContentType="emailAddress"
            returnKeyType="send"
            onSubmitEditing={sendCode}
          />
        ) : (
          <>
            <Input
              label="Code à 6 chiffres"
              icon="lock"
              placeholder="123456"
              value={form.code}
              onChangeText={set('code')}
              error={errors.code}
              keyboardType="number-pad"
              maxLength={6}
              autoComplete="one-time-code"
              textContentType="oneTimeCode"
            />
            <View style={styles.field}>
              <Input
                label="Nouveau mot de passe"
                icon="lock"
                value={form.password}
                onChangeText={set('password')}
                error={errors.password}
                secureTextEntry
                autoComplete="new-password"
                textContentType="newPassword"
              />
              {!errors.password && (
                <Text size="xs" color={colors.textSecondary}>
                  8 caractères minimum, avec au moins une lettre et un chiffre.
                </Text>
              )}
            </View>
            <Text size="sm" weight="semibold" color={colors.safeText} onPress={sendCode}>
              Renvoyer un code
            </Text>
          </>
        )}
        {formError && <FormAlert message={formError} />}
        <Button
          label={busy ? 'Un instant…' : step === 'email' ? 'Recevoir un code' : 'Changer le mot de passe'}
          size="xl"
          elevated
          disabled={busy}
          onPress={step === 'email' ? sendCode : reset}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: spacing['3xl'] },
  subtitle: { marginTop: spacing.md },
  form: { marginTop: spacing['5xl'], gap: spacing['2xl'] },
  field: { gap: spacing.sm },
});
