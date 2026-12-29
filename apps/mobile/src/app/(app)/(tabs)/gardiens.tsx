import { StyleSheet, View } from 'react-native';

import { useGuardians, useToggleGuardianChannel } from '@/api/hooks/guardians';
import { GuardianCard } from '@/components/guardians/GuardianCard';
import { avatarToneAt, Button, Screen, Text } from '@/components/ui';
import { colors, radii, spacing } from '@/theme';

export default function GuardiansScreen() {
  const { data: guardians = [] } = useGuardians();
  const toggle = useToggleGuardianChannel();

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
            onToggleSms={() => toggle.mutate({ id: g.id, channel: 'notifySms', value: !g.notifySms })}
            onToggleEmail={() => toggle.mutate({ id: g.id, channel: 'notifyEmail', value: !g.notifyEmail })}
            onOptions={() => {}}
          />
        ))}
        <Button label="Ajouter un gardien" variant="dashed" icon="plus" style={styles.add} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  titles: { gap: spacing.xs },
  list: { gap: spacing.lg },
  add: { borderRadius: radii['2xl'] },
});
