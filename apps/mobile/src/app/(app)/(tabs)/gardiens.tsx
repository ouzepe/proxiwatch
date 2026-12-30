import type { Guardian } from '@proxiwatch/shared';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

import {
  useDeleteGuardian,
  useGuardians,
  useResendGuardianInvite,
  useToggleGuardianChannel,
} from '@/api/hooks/guardians';
import { GuardianCard } from '@/components/guardians/GuardianCard';
import { GuardianOptionsSheet } from '@/components/guardians/GuardianOptionsSheet';
import { avatarToneAt, Button, ConfirmDialog, Screen, Text } from '@/components/ui';
import { colors, radii, spacing } from '@/theme';

export default function GuardiansScreen() {
  const { data: guardians = [] } = useGuardians();
  const toggle = useToggleGuardianChannel();
  const remove = useDeleteGuardian();
  const resend = useResendGuardianInvite();

  /** Gardien dont la feuille d'options est ouverte. */
  const [selected, setSelected] = useState<Guardian | null>(null);
  /** Gardien en attente de confirmation de suppression. */
  const [toDelete, setToDelete] = useState<Guardian | null>(null);

  const toneOf = (g: Guardian | null) => avatarToneAt(Math.max(0, guardians.findIndex((x) => x.id === g?.id)));

  const edit = () => {
    if (!selected) return;
    const id = selected.id;
    setSelected(null);
    router.push({ pathname: '/gardiens/[id]', params: { id } });
  };

  const resendInvite = () => {
    if (!selected) return;
    const g = selected;
    setSelected(null);
    resend.mutate(g.id, {
      onSuccess: () => Alert.alert('Invitation renvoyée', `Un nouvel e-mail a été envoyé à ${g.email}.`),
      onError: () => Alert.alert('Échec de l’envoi', 'L’invitation n’a pas pu être renvoyée. Réessayez.'),
    });
  };

  const askDelete = () => {
    setToDelete(selected);
    setSelected(null);
  };

  return (
    <Screen withTabBar gap={spacing['2xl']}>
      <View style={styles.titles}>
        <Text size="5xl" weight="semibold" letterSpacing={-0.3} accessibilityRole="header">
          Mes gardiens
        </Text>
        <Text size="md" color={colors.textSecondary}>
          Prévenus dès que vous déclenchez une alerte
        </Text>
      </View>

      <View style={styles.list}>
        {guardians.map((g, i) => (
          <GuardianCard
            key={g.id}
            guardian={g}
            tone={avatarToneAt(i)}
            onToggleSms={g.phone ? () => toggle.mutate({ id: g.id, channel: 'notifySms', value: !g.notifySms }) : undefined}
            onToggleEmail={() => toggle.mutate({ id: g.id, channel: 'notifyEmail', value: !g.notifyEmail })}
            onOptions={() => setSelected(g)}
          />
        ))}
        <Button
          label="Ajouter un gardien"
          variant="dashed"
          icon="plus"
          style={styles.add}
          onPress={() => router.push('/gardiens/ajouter')}
        />
      </View>

      <GuardianOptionsSheet
        guardian={selected}
        tone={toneOf(selected)}
        onEdit={edit}
        onResendInvite={resendInvite}
        onDelete={askDelete}
        onClose={() => setSelected(null)}
      />

      <ConfirmDialog
        visible={toDelete !== null}
        title={`Retirer ${toDelete?.name ?? ''} de vos gardiens ?`}
        message="Ce proche ne sera plus prévenu si vous déclenchez une alerte. Vous pourrez l’inviter à nouveau plus tard."
        confirmLabel="Supprimer"
        pending={remove.isPending}
        onConfirm={() => toDelete && remove.mutate(toDelete.id, { onSettled: () => setToDelete(null) })}
        onCancel={() => setToDelete(null)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  titles: { gap: spacing.xs },
  list: { gap: spacing.lg },
  add: { borderRadius: radii['2xl'] },
});
