import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ApiError } from '@/api/client';
import { Button, FormAlert, Input, Screen, ScreenHeader, Text } from '@/components/ui';
import { useSession } from '@/stores/session';
import { colors, spacing } from '@/theme';
import { errorMessage } from '@/utils/form-errors';

export default function DeleteAccountScreen() {
  const deleteAccount = useSession((s) => s.deleteAccount);
  const [password, setPassword] = useState('');
  const [fieldError, setFieldError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const confirm = async () => {
    if (deleting) return;
    if (!password) {
      setFieldError('Indiquez votre mot de passe pour confirmer');
      return;
    }
    setDeleting(true);
    try {
      // En cas de succès, la session est fermée et l'app revient à l'écran de connexion.
      await deleteAccount(password);
    } catch (err) {
      if (err instanceof ApiError && err.code === 'wrong_password') setFieldError('Mot de passe incorrect');
      else setFormError(errorMessage(err));
      setDeleting(false);
    }
  };

  return (
    <Screen gap={spacing['3xl']}>
      <ScreenHeader title="Supprimer mon compte" titleSize="3xl" />
      <View style={styles.warning}>
        <Text size="base" weight="semibold" color={colors.dangerText}>
          Cette action est définitive.
        </Text>
        <Text size="sm" color={colors.textSecondary} lineHeight={1.45}>
          Votre compte, vos gardiens, vos alertes, vos annonces et vos réglages seront supprimés. Vos gardiens ne seront plus
          prévenus. Pensez à télécharger vos données avant, si vous souhaitez les garder.
        </Text>
      </View>
      <Input
        label="Mot de passe"
        icon="lock"
        value={password}
        onChangeText={(v) => {
          setPassword(v);
          setFieldError(undefined);
          setFormError(null);
        }}
        error={fieldError}
        secureTextEntry
        autoComplete="current-password"
        textContentType="password"
      />
      {formError && <FormAlert message={formError} />}
      <Button
        label={deleting ? 'Suppression…' : 'Supprimer définitivement'}
        variant="danger"
        icon="trash"
        size="xl"
        disabled={deleting}
        onPress={confirm}
        style={styles.submit}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  warning: { gap: spacing.md },
  submit: { marginTop: 'auto' },
});
