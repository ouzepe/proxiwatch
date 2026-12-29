import { Image } from 'expo-image';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, spacing } from '@/theme';

import { Icon } from '../icons/Icon';
import { Text } from '../ui';

type Props = {
  uri: string | null;
  label: string;
  size: 'thumb' | 'hero';
  style?: StyleProp<ViewStyle>;
};

/** Photo de la personne disparue, ou silhouette grise si aucune photo. */
export function PersonPhoto({ uri, label, size, style }: Props) {
  const hero = size === 'hero';
  if (uri) {
    return (
      <View style={style}>
        <Image source={{ uri }} style={styles.fill} contentFit="cover" accessibilityLabel={label} />
      </View>
    );
  }
  return (
    <View
      style={[styles.placeholder, { backgroundColor: hero ? colors.photoPlaceholderLarge : colors.photoPlaceholder }, style]}
      accessibilityLabel={label}
    >
      <Icon
        name="photoPerson"
        size={hero ? 72 : 34}
        color={hero ? colors.photoIconLarge : colors.photoIcon}
        strokeWidth={hero ? 1.4 : 1.6}
      />
      <Text size={hero ? 'sm' : 'xxs'} color={hero ? colors.photoIconLarge : colors.photoIcon}>
        {hero ? 'Photo de la personne' : 'Photo'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { width: '100%', height: '100%' },
  placeholder: { alignItems: 'center', justifyContent: 'center', gap: spacing.xs },
});
