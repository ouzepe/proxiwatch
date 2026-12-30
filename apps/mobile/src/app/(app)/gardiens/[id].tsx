import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { useDeleteGuardian, useGuardian, useUpdateGuardian } from '@/api/hooks/guardians';
import { GuardianForm } from '@/components/guardians/GuardianForm';
import { Avatar, Badge, Button, Card, ConfirmDialog, Screen, ScreenHeader, Text } from '@/components/ui';
import { colors, spacing } from '@/theme';
import { initialOf } from '@/utils/format';

const STATUS = {
  accepted: { label: 'Acceptée', tone: 'safe' as const },
  pending: { label: 'En attente', tone: 'missing' as const },
  declined: { label: 'Refusée', tone: 'danger' as const },
};

export default function EditGuardianScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: guardian, isPending } = useGuardian(id);
  const update = useUpdateGuardian();
  const remove = useDeleteGuardian();
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (isPending) {
    return (
      <Screen scroll={false} contentStyle={styles.center}>
        <ActivityIndicator color={colors.text} />
      </Screen>
    );
  }

  if (!guardian) {
    return (
      <Screen gap={spacing['2xl']}>
        <ScreenHeader title="Gardien introuvable" titleSize="3xl" />
        <Text size="md" color={colors.textSecondary}>
          Ce gardien a peut-être déjà été supprimé.
        </Text>
      </Screen>
    );
  }

  const status = STATUS[guardian.inviteStatus];

  const deleteGuardian = () =>
    remove.mutate(guardian.id, {
      onSuccess: () => {
        setConfirmDelete(false);
        router.back();
      },
    });

  return (
    <Screen gap={spacing['2xl']}>
      <ScreenHeader title="Modifier le gardien" titleSize="3xl" />

      <Card padding={spacing['2xl']} style={styles.identity}>
        <Avatar initial={initialOf(guardian.name)} size={52} />
        <View style={styles.identityText}>
          <Text size="lg" weight="semibold">
            {guardian.name}
          </Text>
          <Text size="sm" color={colors.textSecondary}>
            {guardian.relation}
          </Text>
        </View>
        <Badge label={status.label} tone={status.tone} size="sm" icon={guardian.inviteStatus === 'accepted' ? 'check' : undefined} />
      </Card>

      <GuardianForm
        key={guardian.id}
        initial={guardian}
        submitLabel="Enregistrer"
        pending={update.isPending}
        error={update.isError ? 'Les modifications n’ont pas pu être enregistrées. Réessayez.' : null}
        onSubmit={(input) => update.mutate({ id: guardian.id, input }, { onSuccess: () => router.back() })}
        footer={
          <Button label="Supprimer ce gardien" variant="dangerSoft" size="md" icon="trash" onPress={() => setConfirmDelete(true)} />
        }
      />

      <ConfirmDialog
        visible={confirmDelete}
        title={`Retirer ${guardian.name} de vos gardiens ?`}
        message="Ce proche ne sera plus prévenu si vous déclenchez une alerte. Vous pourrez l’inviter à nouveau plus tard."
        confirmLabel="Supprimer"
        pending={remove.isPending}
        onConfirm={deleteGuardian}
        onCancel={() => setConfirmDelete(false)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
  identity: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  identityText: { flex: 1, gap: spacing.xxs },
});
