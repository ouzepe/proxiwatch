import { View } from 'react-native';

type Props = { color: string; size?: number; ringColor?: string; ringWidth?: number; borderColor?: string };

/** Pastille ronde, avec halo ou bordure optionnels. */
export function StatusDot({ color, size = 8, ringColor, ringWidth = 4, borderColor }: Props) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: color,
        boxShadow: ringColor ? `0 0 0 ${ringWidth}px ${ringColor}` : undefined,
        borderWidth: borderColor ? 2 : 0,
        borderColor,
      }}
    />
  );
}
