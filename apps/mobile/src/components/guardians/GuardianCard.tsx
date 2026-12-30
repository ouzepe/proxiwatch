import type { Guardian } from '@proxiwatch/shared';
import { StyleSheet, View } from 'react-native';

import { colors, spacing } from '@/theme';
import { initialOf } from '@/utils/format';

import { Avatar, Card, Chip, IconButton, Text, type AvatarTone } from '../ui';

type Props = {
  guardian: Guardian;
  tone: AvatarTone;
  /** Absent quand le gardien n'a pas de numéro : la pastille SMS est alors inactive. */
  onToggleSms?: () => void;
  onToggleEmail: () => void;
  onOptions: () => void;
};

/** Carte d'un gardien avec ses canaux de notification (SMS / e-mail). */
export function GuardianCard({ guardian, tone, onToggleSms, onToggleEmail, onOptions }: Props) {
  return (
    <Card gap={spacing.xl}>
      <View style={styles.header}>
        <Avatar initial={initialOf(guardian.name)} tone={tone} size={48} />
        <View style={styles.identity}>
          <Text size="lg" weight="semibold">
            {guardian.name}
          </Text>
          <Text size="sm" color={colors.textSecondary}>
            {guardian.inviteStatus === 'pending' ? `${guardian.relation} · invitation envoyée` : guardian.relation}
          </Text>
        </View>
        <IconButton
          icon="more"
          accessibilityLabel={`Options du gardien ${guardian.name}`}
          background={colors.transparent}
          shadow={null}
          iconColor={colors.textSecondary}
          onPress={onOptions}
        />
      </View>
      <View style={styles.channels}>
        <Chip label="SMS" icon="sms" selected={guardian.notifySms} onPress={onToggleSms} />
        <Chip label="E-mail" icon="mail" selected={guardian.notifyEmail} onPress={onToggleEmail} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  identity: { flex: 1, gap: spacing.xxs },
  channels: { flexDirection: 'row', gap: spacing.md },
});
