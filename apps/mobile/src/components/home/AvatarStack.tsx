import { StyleSheet, View } from 'react-native';

import { Avatar, avatarToneAt } from '../ui';

type Props = { initials: string[]; size?: number };

/** Avatars qui se chevauchent (carte « Gardiens »). */
export function AvatarStack({ initials, size = 30 }: Props) {
  return (
    <View style={styles.row}>
      {initials.map((initial, i) => (
        <Avatar
          key={`${initial}-${i}`}
          initial={initial}
          tone={avatarToneAt(i)}
          size={size}
          borderWidth={2}
          fontSize="xs"
          style={i > 0 ? { marginLeft: -8 } : undefined}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: 'row' } });
