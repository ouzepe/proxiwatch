import { StyleSheet, TextInput, View } from 'react-native';

import { colors, fonts, fontSizes, radii, shadows, spacing } from '@/theme';

import { Icon } from '../icons/Icon';

type Props = { value: string; onChangeText: (v: string) => void };

export function MapSearchBar({ value, onChangeText }: Props) {
  return (
    <View style={styles.bar}>
      <Icon name="search" size={20} color={colors.textSecondary} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder="Rechercher un lieu"
        placeholderTextColor={colors.placeholder}
        accessibilityLabel="Rechercher un lieu"
        returnKeyType="search"
        style={styles.input}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.ml,
    height: 52,
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    paddingHorizontal: spacing['2xl'],
    boxShadow: shadows.search,
  },
  input: { flex: 1, fontFamily: fonts.regular, fontSize: fontSizes.base, color: colors.text, padding: 0 },
});
