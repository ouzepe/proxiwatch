import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  FadeInDown,
  FadeOutUp,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { G, Path, Rect, Circle } from 'react-native-svg';

import { colors, radii } from '@/theme';

import { Text } from '../ui';

const CYCLE_MS = 9000;
const BUILDINGS = [
  { w: 34, h: 46 },
  { w: 26, h: 64 },
  { w: 40, h: 38 },
  { w: 22, h: 58 },
  { w: 44, h: 30 },
  { w: 30, h: 52 },
  { w: 38, h: 42 },
  { w: 28, h: 60 },
];

type Caption = { kicker: string | null; title: string };

/** Visuel animé de la maquette (vélo sur la route, légendes successives). */
export function AdScene({ captions }: { captions: readonly Caption[] }) {
  const reduceMotion = useReducedMotion();
  const [captionIndex, setCaptionIndex] = useState(0);
  const road = useSharedValue(0);
  const bob = useSharedValue(0);
  const spin = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) return;
    road.set(withRepeat(withTiming(-60, { duration: 900, easing: Easing.linear }), -1));
    bob.set(withRepeat(withSequence(withTiming(-3, { duration: 300 }), withTiming(0, { duration: 300 })), -1));
    spin.set(withRepeat(withTiming(360, { duration: 700, easing: Easing.linear }), -1));
    const id = setInterval(() => setCaptionIndex((i) => (i + 1) % captions.length), CYCLE_MS / captions.length);
    return () => clearInterval(id);
  }, [reduceMotion, captions.length, road, bob, spin]);

  const roadStyle = useAnimatedStyle(() => ({ transform: [{ translateX: road.get() }] }));
  const bikeStyle = useAnimatedStyle(() => ({ transform: [{ translateY: bob.get() }] }));
  const wheelStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${spin.get()}deg` }] }));
  const caption = captions[captionIndex]!;

  return (
    <View style={styles.scene} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={styles.skyline}>
        {BUILDINGS.map((b, i) => (
          <View
            key={i}
            style={[styles.building, { width: b.w, height: b.h, backgroundColor: i % 2 ? colors.ad.building2 : colors.ad.building1 }]}
          />
        ))}
      </View>
      <View style={styles.road} />
      <View style={styles.roadLinesClip}>
        <Animated.View style={[styles.roadLines, roadStyle]}>
          {Array.from({ length: 12 }, (_, i) => (
            <View key={i} style={styles.roadLine} />
          ))}
        </Animated.View>
      </View>

      <Animated.View style={[styles.bike, bikeStyle]}>
        <Animated.View style={[styles.wheel, { left: 8 }, wheelStyle]}>
          <Wheel />
        </Animated.View>
        <Animated.View style={[styles.wheel, { left: 80 }, wheelStyle]}>
          <Wheel />
        </Animated.View>
        <Svg width={128} height={80} viewBox="0 0 128 80" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <Path d="M28 56L50 26h34L100 56M50 26l14 30h12L84 26M64 56L50 26" stroke={colors.ad.brand} strokeWidth={5} />
          <Path d="M46 18h12M84 26l-4-12h10" stroke={colors.ad.wheel} strokeWidth={4} />
          <Rect x={56} y={30} width={20} height={10} rx={3} fill={colors.ad.accent} />
        </Svg>
      </Animated.View>

      <View style={styles.captions}>
        <Animated.View key={captionIndex} entering={FadeInDown.duration(400)} exiting={FadeOutUp.duration(400)}>
          {caption.kicker && (
            <Text size="xs" weight="semibold" color={colors.ad.accent}>
              {caption.kicker}
            </Text>
          )}
          <Text size={caption.kicker ? '3xl' : '2xl'} weight="bold" color={colors.onDark} lineHeight={1.12}>
            {caption.title}
          </Text>
        </Animated.View>
      </View>

      <ProgressBar cycleMs={CYCLE_MS} paused={reduceMotion} />
    </View>
  );
}

function Wheel() {
  return (
    <Svg width={40} height={40} viewBox="8 36 40 40" fill="none" strokeLinecap="round">
      <Circle cx={28} cy={56} r={18} stroke={colors.ad.wheel} strokeWidth={4} />
      <G stroke={colors.ad.spokes} strokeWidth={1.5}>
        <Path d="M28 38v36M10 56h36M15 43l26 26M41 43L15 69" />
      </G>
    </Svg>
  );
}

function ProgressBar({ cycleMs, paused }: { cycleMs: number; paused: boolean }) {
  const width = useSharedValue(0);
  useEffect(() => {
    if (paused) return;
    width.set(withRepeat(withTiming(100, { duration: cycleMs, easing: Easing.linear }), -1));
  }, [cycleMs, paused, width]);
  const style = useAnimatedStyle(() => ({ width: `${width.get()}%` }));
  return (
    <View style={styles.progressTrack}>
      <Animated.View style={[styles.progressFill, style]} />
    </View>
  );
}

const styles = StyleSheet.create({
  scene: { height: 186, borderRadius: radii.input, overflow: 'hidden', backgroundColor: colors.ad.sky },
  skyline: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 38,
    height: 70,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 6,
    paddingHorizontal: 8,
    opacity: 0.9,
  },
  building: { borderTopLeftRadius: radii.xs, borderTopRightRadius: radii.xs },
  road: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 38, backgroundColor: colors.ad.road },
  roadLinesClip: { position: 'absolute', left: 0, right: 0, bottom: 17, height: 4, overflow: 'hidden' },
  roadLines: { flexDirection: 'row', gap: 32, width: 900 },
  roadLine: { width: 28, height: 4, backgroundColor: colors.ad.roadLine },
  bike: { position: 'absolute', left: 22, bottom: 26, width: 128, height: 80 },
  wheel: { position: 'absolute', top: 36, width: 40, height: 40 },
  captions: { position: 'absolute', right: 16, top: 34, width: 170, height: 70 },
  progressTrack: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 3, backgroundColor: colors.ad.progressTrack },
  progressFill: { height: 3, backgroundColor: colors.ad.accent },
});
