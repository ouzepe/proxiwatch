import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, radii, spacing } from '@/theme';

import { Icon } from '../icons/Icon';

type Props = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: ReactNode;
  accessibilityLabel: string;
};

export function Checkbox({ checked, onChange, children, accessibilityLabel }: Props) {
  return (
    <Pressable
      onPress={() => onChange(!checked)}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={accessibilityLabel}
      style={styles.row}
    >
      <View style={[styles.box, checked && styles.checked]}>
        {checked && <Icon name="check" size={14} color={colors.onPrimary} strokeWidth={3} />}
      </View>
      <View style={styles.label}>{children}</View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.ml, paddingTop: spacing.xxs },
  box: {
    width: 20,
    height: 20,
    borderRadius: radii.sm - 2,
    borderWidth: 1.5,
    borderColor: colors.borderDashed,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checked: { backgroundColor: colors.primary, borderColor: colors.primary },
  label: { flex: 1 },
});
