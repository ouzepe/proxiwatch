import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { colors } from '@/theme';

import { ICONS, type IconName } from './icon-paths';

type Props = {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
};

export function Icon({ name, size = 20, color = colors.text, strokeWidth = 2 }: Props) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {ICONS[name].map((shape, i) => {
        switch (shape.type) {
          case 'path':
            return <Path key={i} d={shape.d} fill={shape.filled ? color : 'none'} />;
          case 'circle':
            return (
              <Circle
                key={i}
                cx={shape.cx}
                cy={shape.cy}
                r={shape.r}
                strokeDasharray={shape.dash}
                fill={shape.filled ? color : 'none'}
                stroke={shape.filled ? 'none' : color}
              />
            );
          case 'rect':
            return (
              <Rect key={i} x={shape.x} y={shape.y} width={shape.width} height={shape.height} rx={shape.rx} />
            );
        }
      })}
    </Svg>
  );
}

export type { IconName };
