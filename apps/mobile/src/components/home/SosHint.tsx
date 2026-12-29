import { StyleSheet } from 'react-native';

import { colors, spacing } from '@/theme';

import { Text } from '../ui';

/** Texte sous le bouton SOS ; avertit si la localisation manque. */
export function SosHint({ locationGranted }: { locationGranted: boolean }) {
  return (
    <Text
      size="md"
      color={locationGranted ? colors.textSecondary : colors.dangerText}
      weight={locationGranted ? 'regular' : 'semibold'}
      align="center"
      lineHeight={1.45}
      style={styles.text}
    >
      {locationGranted
        ? 'Vos gardiens sont prévenus et les utilisateurs proches voient votre position.'
        : 'Autorisez la localisation pour pouvoir lancer une alerte.'}
    </Text>
  );
}

const styles = StyleSheet.create({ text: { marginTop: spacing.lg, maxWidth: 300, alignSelf: 'center' } });
