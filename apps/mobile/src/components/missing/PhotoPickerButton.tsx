import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, radii, spacing } from '@/theme';

import { Icon } from '../icons/Icon';
import { Text } from '../ui';

type Props = { uri: string | null; onPress: () => void };

/** Zone pointillée « Ajouter une photo récente », ou aperçu de la photo choisie. */
export function PhotoPickerButton({ uri, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={uri ? 'Changer la photo' : 'Ajouter une photo récente'}
      style={({ pressed }) => [styles.zone, pressed && { opacity: 0.85 }]}
    >
      {uri ? (
        <Image source={{ uri }} style={styles.preview} contentFit="cover" />
      ) : (
        <>
          <View style={styles.iconCircle}>
            <Icon name="camera" size={22} color={colors.safeText} strokeWidth={1.9} />
          </View>
          <Text size="md" weight="semibold">
            Ajouter une photo récente
          </Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  zone: {
    height: 128,
    borderRadius: radii['3xl'],
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.borderDashed,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    overflow: 'hidden',
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.safeSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  preview: { width: '100%', height: '100%' },
});
