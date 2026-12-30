import { changePasswordSchema } from '@proxiwatch/shared';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

import { ApiError } from '@/api/client';
import { api } from '@/api/endpoints';
import { Button, FormAlert, Input, Screen, ScreenHeader, Text } from '@/components/ui';
import { useSession } from '@/stores/session';
import { colors, spacing } from '@/theme';
import { apiFieldErrors, errorMessage, zodFieldErrors, type FieldErrors } from '@/utils/form-errors';

type Field = 'currentPassword' | 'newPassword' | 'confirm';

export default function ChangePasswordScreen() {
  const replaceTokens = useSession((s) => s.replaceTokens);
  const [form, setForm] = useState<Record<Field, string>>({ currentPassword: '', newPassword: '', confirm: '' });
  const [errors, setErrors] = useState<FieldErrors<Field>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const set = (key: Field) => (value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
    setFormError(null);
  };

  const save = async () => {
    if (saving) return;
    const parsed = changePasswordSchema.safeParse(form);
    const next: FieldErrors<Field> = parsed.success ? {} : zodFieldErrors<Field>(parsed.error);
    if (form.confirm !== form.newPassword) next.confirm = 'Les deux mots de passe ne correspondent pas';
    if (!parsed.success || next.confirm) {
      setErrors(next);
      return;
    }
    setSaving(true);
    try {
      await replaceTokens(await api.account.changePassword(parsed.data));
      Alert.alert('Mot de passe modifié', 'Vos autres appareils ont été déconnectés.');
      router.back();
    } catch (err) {
      if (err instanceof ApiError && err.code === 'wrong_password') setErrors({ currentPassword: 'Mot de passe actuel incorrect' });
      else if (err instanceof ApiError && Object.keys(err.fieldErrors).length) setErrors(apiFieldErrors<Field>(err));
      else setFormError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen gap={spacing['3xl']}>
      <ScreenHeader title="Changer le mot de passe" titleSize="3xl" />
      <View style={styles.form}>
        <Input
          label="Mot de passe actuel"
          icon="lock"
          value={form.currentPassword}
          onChangeText={set('currentPassword')}
          error={errors.currentPassword}
          secureTextEntry
          autoComplete="current-password"
          textContentType="password"
        />
        <View style={styles.field}>
          <Input
            label="Nouveau mot de passe"
            icon="lock"
            value={form.newPassword}
            onChangeText={set('newPassword')}
            error={errors.newPassword}
            secureTextEntry
            autoComplete="new-password"
            textContentType="newPassword"
          />
          {!errors.newPassword && (
            <Text size="xs" color={colors.textSecondary}>
              8 caractères minimum, avec au moins une lettre et un chiffre.
            </Text>
          )}
        </View>
        <Input
          label="Confirmer le nouveau mot de passe"
          icon="lock"
          value={form.confirm}
          onChangeText={set('confirm')}
          error={errors.confirm}
          secureTextEntry
          autoComplete="new-password"
          textContentType="newPassword"
        />
        {formError && <FormAlert message={formError} />}
      </View>
      <Button label={saving ? 'Enregistrement…' : 'Enregistrer'} size="xl" elevated disabled={saving} onPress={save} style={styles.save} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing['2xl'] },
  field: { gap: spacing.sm },
  save: { marginTop: 'auto' },
});
