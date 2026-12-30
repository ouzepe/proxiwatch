import { profileUpdateSchema } from '@proxiwatch/shared';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ApiError } from '@/api/client';
import { api } from '@/api/endpoints';
import { ProfileAvatar } from '@/components/profile/ProfileAvatar';
import { Button, FormAlert, Input, Screen, ScreenHeader, Text } from '@/components/ui';
import { useChangeAvatar } from '@/hooks/useChangeAvatar';
import { useSession } from '@/stores/session';
import { colors, spacing } from '@/theme';
import { apiFieldErrors, errorMessage, zodFieldErrors, type FieldErrors } from '@/utils/form-errors';

type Field = 'firstName' | 'lastName' | 'email' | 'phone';

const CONFLICT_FIELD: Record<string, Field> = { email_taken: 'email', phone_taken: 'phone' };

export default function AccountInfoScreen() {
  const user = useSession((s) => s.user)!;
  const setUser = useSession((s) => s.setUser);
  const avatar = useChangeAvatar();
  const [form, setForm] = useState<Record<Field, string>>({
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    phone: user.phone,
  });
  const [errors, setErrors] = useState<FieldErrors<Field>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const set = (key: Field) => (value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
    setFormError(null);
  };

  const unchanged =
    form.firstName.trim() === user.firstName &&
    form.lastName.trim() === user.lastName &&
    form.email.trim().toLowerCase() === user.email.toLowerCase() &&
    form.phone.trim() === user.phone;

  /** Enregistré seulement si tout est valide et que l'API accepte (e-mail et téléphone uniques). */
  const save = async () => {
    if (saving) return;
    if (unchanged) {
      router.back();
      return;
    }
    const parsed = profileUpdateSchema.safeParse(form);
    if (!parsed.success) {
      setErrors(zodFieldErrors<Field>(parsed.error));
      return;
    }
    setSaving(true);
    try {
      setUser(await api.account.update(parsed.data));
      router.back();
    } catch (err) {
      if (err instanceof ApiError && CONFLICT_FIELD[err.code]) setErrors({ [CONFLICT_FIELD[err.code]!]: err.message });
      else if (err instanceof ApiError && err.code === 'validation_error' && Object.keys(err.fieldErrors).length) {
        setErrors(apiFieldErrors<Field>(err));
      } else setFormError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen gap={spacing['3xl']}>
      <ScreenHeader title="Infos du compte" />
      <View style={styles.avatar}>
        <ProfileAvatar initial={user.firstName.charAt(0)} uri={user.avatarUrl} onChangePhoto={avatar.change} />
        {avatar.uploading && (
          <Text size="xs" color={colors.textSecondary}>
            Envoi de la photo…
          </Text>
        )}
      </View>
      <View style={styles.form}>
        <View style={styles.row}>
          <View style={styles.half}>
            <Input label="Prénom" icon="user" value={form.firstName} onChangeText={set('firstName')} error={errors.firstName} autoComplete="given-name" />
          </View>
          <View style={styles.half}>
            <Input label="Nom" value={form.lastName} onChangeText={set('lastName')} error={errors.lastName} autoComplete="family-name" />
          </View>
        </View>
        <Input
          label="Adresse e-mail"
          icon="mail"
          value={form.email}
          onChangeText={set('email')}
          error={errors.email}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
        />
        <Input
          label="Numéro de téléphone"
          icon="phone"
          value={form.phone}
          onChangeText={set('phone')}
          error={errors.phone}
          keyboardType="phone-pad"
          autoComplete="tel"
        />
        <Text size="sm" color={colors.textSecondary} lineHeight={1.4}>
          Votre numéro sert à vous joindre en cas d’alerte. Il n’est jamais visible par les autres utilisateurs.
        </Text>
        {formError && <FormAlert message={formError} />}
      </View>
      <Button
        label={saving ? 'Enregistrement…' : 'Enregistrer'}
        size="xl"
        elevated
        disabled={saving}
        onPress={save}
        style={styles.save}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  avatar: { alignItems: 'center', marginTop: spacing.sm, gap: spacing.md },
  form: { gap: spacing['2xl'], marginTop: spacing.sm },
  row: { flexDirection: 'row', gap: spacing.lg },
  half: { flex: 1 },
  save: { marginTop: 'auto' },
});
