import { useState, type ComponentRef, type Ref } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { colors, fonts, fontSizes, layout, radii, shadows, spacing } from '@/theme';

import { Icon, type IconName } from '../icons/Icon';
import { Text } from './Text';

type Props = TextInputProps & {
  label?: string;
  icon?: IconName;
  iconColor?: string;
  /** `compact` : formulaire de signalement (hauteur 54, rayon 16). */
  density?: 'regular' | 'compact';
  error?: string;
  ref?: Ref<ComponentRef<typeof TextInput>>;
};

export function Input({
  label,
  icon,
  iconColor = colors.textSecondary,
  density = 'regular',
  error,
  multiline,
  style,
  onFocus,
  onBlur,
  ref,
  ...rest
}: Props) {
  const [focused, setFocused] = useState(false);
  const compact = density === 'compact';
  const height = compact ? layout.control.inputCompact : layout.control.input;

  return (
    <View style={[styles.wrapper, { gap: compact ? spacing.sm : spacing.md }]}>
      {label && (
        <Text size="sm" weight="semibold">
          {label}
        </Text>
      )}
      <View
        style={[
          styles.field,
          {
            borderRadius: compact ? radii.input : radii.xl,
            paddingHorizontal: compact ? spacing.xl : spacing['2xl'],
          },
          multiline ? styles.multiline : { height },
          focused && styles.focused,
          error ? styles.errored : null,
        ]}
      >
        {icon && <Icon name={icon} size={20} color={iconColor} strokeWidth={icon === 'pin' ? 2 : 1.8} />}
        <TextInput
          ref={ref}
          {...rest}
          multiline={multiline}
          placeholderTextColor={colors.placeholder}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          style={[styles.input, multiline && styles.inputMultiline, style]}
        />
      </View>
      {error && (
        <Text size="xs" color={colors.dangerText}>
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { minWidth: 0 },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.ml,
    backgroundColor: colors.surface,
    boxShadow: shadows.input,
    borderWidth: 1.5,
    borderColor: colors.transparent,
  },
  multiline: { alignItems: 'flex-start', paddingVertical: spacing.xl },
  focused: { borderColor: colors.safe },
  errored: { borderColor: colors.danger },
  input: {
    flex: 1,
    minWidth: 0,
    fontFamily: fonts.regular,
    fontSize: fontSizes.base,
    color: colors.text,
    padding: 0,
  },
  inputMultiline: { minHeight: 66, textAlignVertical: 'top' },
});
