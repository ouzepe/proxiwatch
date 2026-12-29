import { Pressable, StyleSheet, View } from 'react-native';

import { colors, radii, shadows } from '@/theme';

import { Icon } from '../icons/Icon';
import { Avatar } from '../ui';

type Props = { initial: string; onChangePhoto: () => void };

/** Grand avatar carré arrondi avec bouton « Changer la photo ». */
export function ProfileAvatar({ initial, onChangePhoto }: Props) {
  return (
    <View>
      <Avatar
        initial={initial}
        size={92}
        radius={radii.tabBar}
        borderWidth={4}
        fontSize="9xl"
        shadow={shadows.avatarLarge}
      />
      <Pressable
        onPress={onChangePhoto}
        accessibilityRole="button"
        accessibilityLabel="Changer la photo"
        style={styles.camera}
      >
        <Icon name="camera" size={16} color={colors.onPrimary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  camera: {
    position: 'absolute',
    right: -8,
    bottom: -6,
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 3,
    borderColor: colors.background,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
