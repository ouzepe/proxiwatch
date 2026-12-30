import type { Guardian } from '@proxiwatch/shared';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, radii, shadows, spacing } from '@/theme';
import { initialOf } from '@/utils/format';

import { Icon, type IconName } from '../icons/Icon';
import { Avatar, Text, TILE_TONES, type AvatarTone, type TileTone } from '../ui';

type Props = {
  guardian: Guardian | null;
  tone: AvatarTone;
  onEdit: () => void;
  onResendInvite: () => void;
  onDelete: () => void;
  onClose: () => void;
};

/** Feuille du bas ouverte par le bouton « … » d'un gardien. */
export function GuardianOptionsSheet({ guardian, tone, onEdit, onResendInvite, onDelete, onClose }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={guardian !== null} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={styles.root}>
        <Pressable style={styles.scrim} onPress={onClose} accessibilityLabel="Fermer" accessibilityRole="button" />
        {guardian && (
          <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 20) + spacing.md }]} accessibilityViewIsModal>
            <View style={styles.handle} />
            <View style={styles.header}>
              <Avatar initial={initialOf(guardian.name)} tone={tone} size={48} />
              <View style={styles.headerText}>
                <Text size="xl" weight="semibold" accessibilityRole="header">
                  {guardian.name}
                </Text>
                <Text size="sm" color={colors.textSecondary} numberOfLines={1}>
                  {guardian.relation} · {guardian.email}
                </Text>
              </View>
            </View>
            <OptionRow icon="pencil" tone="neutral" label="Modifier" hint="Nom, lien, e-mail, téléphone, canaux" onPress={onEdit} separator />
            <OptionRow
              icon="send"
              tone="safe"
              label="Renvoyer l’invitation"
              hint={`Par e-mail à ${guardian.email}`}
              onPress={onResendInvite}
              separator
            />
            <OptionRow icon="trash" tone="danger" label="Supprimer" hint="Ce proche ne sera plus prévenu" onPress={onDelete} danger />
            <Pressable onPress={onClose} accessibilityRole="button" style={({ pressed }) => [styles.cancel, pressed && { opacity: 0.85 }]}>
              <Text size="base" weight="semibold">
                Annuler
              </Text>
            </Pressable>
          </View>
        )}
      </View>
    </Modal>
  );
}

type RowProps = {
  icon: IconName;
  tone: TileTone;
  label: string;
  hint: string;
  onPress: () => void;
  separator?: boolean;
  danger?: boolean;
};

function OptionRow({ icon, tone, label, hint, onPress, separator, danger }: RowProps) {
  const t = TILE_TONES[tone];
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={hint}
      style={({ pressed }) => [styles.row, separator && styles.separator, pressed && { opacity: 0.7 }]}
    >
      <View style={[styles.tile, { backgroundColor: t.bg }]}>
        <Icon name={icon} size={22} color={t.fg} strokeWidth={1.9} />
      </View>
      <View style={styles.rowText}>
        <Text size="base" weight="semibold" color={danger ? colors.dangerText : colors.text}>
          {label}
        </Text>
        <Text size="xs" color={colors.textSecondary} numberOfLines={1}>
          {hint}
        </Text>
      </View>
      <Icon name="chevronRight" size={18} color={colors.textSecondary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end' },
  scrim: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: colors.scrim },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radii.sheet,
    borderTopRightRadius: radii.sheet,
    paddingTop: spacing.ml,
    paddingHorizontal: spacing['4xl'],
    boxShadow: shadows.bottomSheet,
  },
  handle: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: colors.sheetHandle },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, paddingTop: spacing['2xl'], paddingBottom: spacing.lg, paddingHorizontal: spacing.xs },
  headerText: { flex: 1, gap: spacing.xxs },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.xl, paddingVertical: spacing.xl, paddingHorizontal: spacing.xs },
  separator: { borderBottomWidth: 1, borderBottomColor: colors.separator },
  tile: { width: 44, height: 44, borderRadius: radii.lg, alignItems: 'center', justifyContent: 'center' },
  rowText: { flex: 1, gap: 1 },
  cancel: {
    marginTop: spacing.lg,
    height: 54,
    borderRadius: radii.xl,
    backgroundColor: colors.neutralButton,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
