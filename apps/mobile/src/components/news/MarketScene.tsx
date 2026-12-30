import { StyleSheet } from 'react-native';
import Svg, { Circle, Defs, G, Path, Pattern, Polygon, Rect } from 'react-native-svg';

import { colors } from '@/theme';

const s = colors.news.scene;

/** Guirlande lumineuse : positions des ampoules le long du fil. */
const LIGHTS: [number, number, string][] = [
  [20, 55, s.lightYellow], [50, 63, s.lightOrange], [80, 67, s.lightTeal], [110, 66, s.lightYellow],
  [140, 61, s.lightOrange], [170, 52, s.lightTeal], [200, 44, s.lightYellow], [230, 37, s.lightOrange],
  [260, 33, s.lightTeal], [290, 36, s.lightYellow], [320, 43, s.lightOrange],
];

const STARS: [number, number, number][] = [
  [40, 22, 1.6], [120, 14, 1.2], [250, 20, 1.4], [200, 10, 1],
];

const SNOW: [number, number, number][] = [
  [70, 90, 1.8], [165, 80, 1.6], [268, 76, 1.8], [330, 96, 1.4],
];

type Stall = { x: number; y: number; w: number; awning: string; counter: string };
const STALLS: Stall[] = [
  { x: 86, y: 120, w: 72, awning: 'awR', counter: s.counter },
  { x: 176, y: 112, w: 84, awning: 'awT', counter: s.counterDark },
  { x: 278, y: 122, w: 66, awning: 'awB', counter: s.counter },
];

function Awning({ id, color }: { id: string; color: string }) {
  return (
    <Pattern id={id} width={14} height={20} patternUnits="userSpaceOnUse">
      <Rect width={7} height={20} fill={color} />
      <Rect x={7} width={7} height={20} fill={s.awningLight} />
    </Pattern>
  );
}

/** Illustration décorative de la carte « À la une » (marché de Noël de nuit). */
export function MarketScene() {
  return (
    <Svg
      width="100%"
      height="100%"
      viewBox="0 0 350 210"
      preserveAspectRatio="xMidYMid slice"
      style={StyleSheet.absoluteFill}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Defs>
        <Awning id="awR" color={s.awningRed} />
        <Awning id="awT" color={s.awningTeal} />
        <Awning id="awB" color={s.awningBlue} />
      </Defs>
      <Rect width={350} height={210} fill={s.sky} />
      <Circle cx={306} cy={36} r={13} fill={s.moon} />
      {STARS.map(([cx, cy, r]) => (
        <Circle key={`star-${cx}`} cx={cx} cy={cy} r={r} fill={s.star} />
      ))}
      <Path d="M0 46 Q 90 86 175 50 T 350 52" stroke={s.wire} strokeWidth={2} fill="none" />
      {LIGHTS.map(([cx, cy, fill]) => (
        <Circle key={`light-${cx}`} cx={cx} cy={cy} r={4} fill={fill} />
      ))}
      <Polygon points="40,70 12,170 68,170" fill={s.tree} />
      <Polygon points="40,96 20,150 60,150" fill={s.treeLight} />
      <Circle cx={40} cy={68} r={4} fill={s.lightYellow} />
      {STALLS.map((st) => (
        <G key={st.awning}>
          <Rect x={st.x} y={st.y} width={st.w} height={56} fill={s.stall} />
          <Rect x={st.x + 10} y={st.y + 14} width={st.w - 20} height={16} rx={3} fill={s.lightYellow} />
          <Rect x={st.x} y={st.y + 30} width={st.w} height={26} fill={st.counter} />
          <Rect x={st.x - 4} y={st.y - 18} width={st.w + 8} height={20} fill={`url(#${st.awning})`} />
        </G>
      ))}
      <Rect y={174} width={350} height={36} fill={s.ground} />
      {SNOW.map(([cx, cy, r]) => (
        <Circle key={`snow-${cx}`} cx={cx} cy={cy} r={r} fill={s.star} opacity={0.8} />
      ))}
    </Svg>
  );
}
