import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { colors, radii, shadows, spacing } from '@/theme';

import { Icon, type IconName } from '../icons/Icon';
import { Button } from './Button';
import { Text } from './Text';

type Props = {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel?: string;
  icon?: IconName;
  /** `danger` : bouton de confirmation rouge (suppression). */
  tone?: 'danger' | 'default';
  pending?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

/** Boîte de confirmation centrée sur fond assombri (ex. « Retirer Marie de vos gardiens ? »). */
export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel,
  cancelLabel = 'Annuler',
  icon = 'trash',
  tone = 'danger',
  pending = false,
  onConfirm,
  onCancel,
}: Props) {
  const danger = tone === 'danger';
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel} statusBarTranslucent>
      <View style={styles.root}>
        <Pressable style={styles.scrim} onPress={onCancel} accessibilityLabel="Fermer" accessibilityRole="button" />
        <View style={styles.card} accessibilityViewIsModal accessibilityRole="alert">
          <View style={[styles.icon, { backgroundColor: danger ? colors.dangerSoft : colors.neutralSoft }]}>
            <Icon name={icon} size={30} color={danger ? colors.dangerStrong : colors.text} strokeWidth={1.9} />
          </View>
          <Text size="2xl" weight="semibold" align="center" lineHeight={1.25} accessibilityRole="header">
            {title}
          </Text>
          <Text size="md" color={colors.textSecondary} align="center" lineHeight={1.45}>
            {message}
          </Text>
          <View style={styles.actions}>
            <Button
              label={pending ? 'Un instant…' : confirmLabel}
              variant={danger ? 'danger' : 'primary'}
              size="md"
              disabled={pending}
              onPress={onConfirm}
            />
            <Pressable
              onPress={onCancel}
              accessibilityRole="button"
              style={({ pressed }) => [styles.cancel, pressed && { opacity: 0.85 }]}
            >
              <Text size="base" weight="semibold">
                {cancelLabel}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'center', paddingHorizontal: spacing['5xl'] },
  scrim: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: colors.scrim },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.sheet,
    paddingTop: spacing['5xl'],
    paddingHorizontal: spacing['4xl'],
    paddingBottom: spacing['4xl'],
    alignItems: 'center',
    gap: spacing.ml,
    boxShadow: shadows.dialog,
  },
  icon: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.sm },
  actions: { alignSelf: 'stretch', gap: spacing.ml, marginTop: spacing.lg },
  cancel: {
    height: 52,
    borderRadius: radii.xl,
    backgroundColor: colors.neutralButton,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
