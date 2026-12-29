import * as Application from 'expo-application';
import { StyleSheet } from 'react-native';

import { colors, spacing } from '@/theme';

import { Text } from '../ui';

export function AppVersion() {
  return (
    <Text size="xs" color={colors.textSecondary} align="center" style={styles.text}>
      ProxiWatch · version {Application.nativeApplicationVersion ?? '0.1.0'}
    </Text>
  );
}

const styles = StyleSheet.create({ text: { marginTop: 'auto', paddingTop: spacing['2xl'] } });
