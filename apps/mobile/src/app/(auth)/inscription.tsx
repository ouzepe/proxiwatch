import { registerInputSchema } from '@proxiwatch/shared';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ApiError } from '@/api/client';
import { api } from '@/api/endpoints';
import { Logo } from '@/components/brand/Logo';
import { Button, Checkbox, FormAlert, IconButton, Input, Screen, Text } from '@/components/ui';
import { useSession } from '@/stores/session';
import { colors, shadows, spacing } from '@/theme';
import { apiFieldErrors, errorMessage, zodFieldErrors, type FieldErrors } from '@/utils/form-errors';

type Field = 'firstName' | 'lastName' | 'email' | 'phone' | 'password' | 'acceptTerms';
type Form = Record<Exclude<Field, 'acceptTerms'>, string>;

const EMPTY: Form = { firstName: '', lastName: '', email: '', phone: '', password: '' };

/** Erreurs métier de l'API rattachées au bon champ. */
const CONFLICT_FIELD: Record<string, Field> = { email_taken: 'email', phone_taken: 'phone' };

const EMAIL_TAKEN = 'Cette adresse e-mail est déjà utilisée par un autre compte. Choisissez-en une autre, ou connectez-vous si c’est la vôtre.';

export default function SignUpScreen() {
  const signUp = useSession((s) => s.signUp);
  const [form, setForm] = useState<Form>(EMPTY);
  const [accepted, setAccepted] = useState(false);
  const [errors, setErrors] = useState<FieldErrors<Field>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const set = (key: keyof Form) => (value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
    setFormError(null);
  };

  /** Dès que l'e-mail est saisi : prévient tout de suite si un autre compte l'utilise déjà. */
  const checkEmail = async () => {
    const email = form.email.trim().toLowerCase();
    if (!registerInputSchema.shape.email.safeParse(email).success) return;
    try {
      const { available } = await api.auth.emailAvailable(email);
      if (!available && form.email.trim().toLowerCase() === email) setErrors((e) => ({ ...e, email: EMAIL_TAKEN }));
    } catch {
      // Vérification facultative : l'API refera le contrôle à l'envoi.
    }
  };

  /** Le compte n'est créé (et l'app ouverte) que si tous les champs sont valides et que l'API accepte. */
  const submit = async () => {
    if (submitting) return;
    setFormError(null);
    const parsed = registerInputSchema.safeParse({ ...form, acceptTerms: accepted });
    if (!parsed.success) {
      setErrors(zodFieldErrors<Field>(parsed.error));
      return;
    }
    setErrors({});
    setSubmitting(true);
    try {
      await signUp(parsed.data);
    } catch (err) {
      if (err instanceof ApiError && CONFLICT_FIELD[err.code]) setErrors({ [CONFLICT_FIELD[err.code]!]: err.message });
      else if (err instanceof ApiError && err.code === 'validation_error') {
        const fields = apiFieldErrors<Field>(err);
        setErrors(fields);
        if (Object.keys(fields).length === 0) setFormError(errorMessage(err));
      }
      else setFormError(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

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
            <Input label="Prénom" placeholder="Léa" value={form.firstName} onChangeText={set('firstName')} error={errors.firstName} autoComplete="given-name" textContentType="givenName" />
          </View>
          <View style={styles.half}>
            <Input label="Nom" placeholder="Martin" value={form.lastName} onChangeText={set('lastName')} error={errors.lastName} autoComplete="family-name" textContentType="familyName" />
          </View>
        </View>
        <Input
          label="E-mail"
          icon="mail"
          placeholder="votre@email.com"
          value={form.email}
          onChangeText={set('email')}
          onBlur={checkEmail}
          error={errors.email}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          textContentType="emailAddress"
        />
        <Input
          label="Téléphone"
          icon="phone"
          placeholder="06 00 00 00 00"
          value={form.phone}
          onChangeText={set('phone')}
          error={errors.phone}
          keyboardType="phone-pad"
          autoComplete="tel"
          textContentType="telephoneNumber"
        />
        <View style={styles.field}>
          <Input
            label="Mot de passe"
            icon="lock"
            placeholder="8 caractères minimum"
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
        <View style={styles.field}>
          <Checkbox
            checked={accepted}
            onChange={(v) => {
              setAccepted(v);
              setErrors((e) => ({ ...e, acceptTerms: undefined }));
            }}
            accessibilityLabel="J’accepte les conditions d’utilisation et la politique de confidentialité"
          >
            <Text size="sm" color={colors.textSecondary} lineHeight={1.4}>
              J’accepte les{' '}
              <Text size="sm" weight="semibold" color={colors.safeText} onPress={() => router.push('/conditions')}>
                conditions d’utilisation
              </Text>{' '}
              et la politique de confidentialité.
            </Text>
          </Checkbox>
          {errors.acceptTerms && (
            <Text size="xs" color={colors.dangerText}>
              {errors.acceptTerms}
            </Text>
          )}
        </View>
        {formError && <FormAlert message={formError} />}
        <Button
          label={submitting ? 'Création du compte…' : 'Créer mon compte'}
          size="xl"
          elevated
          disabled={submitting}
          onPress={submit}
          style={styles.submit}
        />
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
  field: { gap: spacing.sm },
  submit: { marginTop: spacing.xs },
  footer: { marginTop: 'auto', paddingTop: spacing['5xl'] },
});
