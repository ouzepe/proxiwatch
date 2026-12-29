import { SOS_HOLD_MS } from '@proxiwatch/shared';
import * as Haptics from 'expo-haptics';
import { useCallback } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedProps, useAnimatedStyle } from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';

import { useHoldToConfirm } from '@/hooks/useHoldToConfirm';
import { colors, shadows } from '@/theme';

import { Text } from '../ui';

const OUTER = 232;
const MIDDLE = 190;
const BUTTON = 152;
const RING_STROKE = 6;
const RING_RADIUS = (MIDDLE - RING_STROKE) / 2;
const RING_LENGTH = 2 * Math.PI * RING_RADIUS;

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

type Props = {
  onTrigger: () => void;
  /** SOS silencieux : ni vibration ni son. */
  silent: boolean;
  /** Verrouillé (localisation non autorisée) : le maintien ne démarre pas. */
  locked?: boolean;
  onLockedPress?: () => void;
};

/**
 * Bouton SOS : maintien de 3 s pour éviter les déclenchements accidentels.
 * Un anneau se remplit pendant le maintien ; relâcher avant la fin annule.
 */
export function SosButton({ onTrigger, silent, locked = false, onLockedPress }: Props) {
  const handleConfirm = useCallback(() => {
    if (!silent) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    onTrigger();
  }, [onTrigger, silent]);

  const { progress, start, cancel } = useHoldToConfirm(SOS_HOLD_MS, handleConfirm);

  const ringProps = useAnimatedProps(() => ({
    strokeDashoffset: RING_LENGTH * (1 - progress.get()),
  }));
  const buttonStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 - progress.get() * 0.04 }],
  }));

  const onPressIn = () => {
    if (locked) return;
    if (!silent) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    start();
  };

  return (
    <View style={styles.outer}>
      <View style={styles.middle}>
        <Svg width={MIDDLE} height={MIDDLE} style={StyleSheet.absoluteFill} pointerEvents="none">
          <AnimatedCircle
            cx={MIDDLE / 2}
            cy={MIDDLE / 2}
            r={RING_RADIUS}
            stroke={colors.danger}
            strokeWidth={RING_STROKE}
            strokeLinecap="round"
            fill="none"
            strokeDasharray={`${RING_LENGTH} ${RING_LENGTH}`}
            animatedProps={ringProps}
            transform={`rotate(-90 ${MIDDLE / 2} ${MIDDLE / 2})`}
          />
        </Svg>
        <Pressable
          onPressIn={onPressIn}
          onPressOut={locked ? undefined : cancel}
          onPress={locked ? onLockedPress : undefined}
          accessibilityRole="button"
          accessibilityLabel="Déclencher une alerte SOS"
          accessibilityHint={locked ? 'Localisation requise pour lancer une alerte' : 'Maintenez appuyé pendant 3 secondes'}
          accessibilityState={{ disabled: locked }}
        >
          <Animated.View style={[styles.button, buttonStyle, locked && styles.locked]}>
            <Text size="sos" weight="bold" color={colors.onDark} letterSpacing={1} style={styles.sosLabel}>
              SOS
            </Text>
            <Text size="sm" weight="medium" color={colors.onDark}>
              Maintenir 3 s
            </Text>
          </Animated.View>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    width: OUTER,
    height: OUTER,
    borderRadius: OUTER / 2,
    backgroundColor: colors.dangerHalo1,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
  middle: {
    width: MIDDLE,
    height: MIDDLE,
    borderRadius: MIDDLE / 2,
    backgroundColor: colors.dangerHalo2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  button: {
    width: BUTTON,
    height: BUTTON,
    borderRadius: BUTTON / 2,
    backgroundColor: colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    boxShadow: shadows.sos,
  },
  sosLabel: { lineHeight: 48 },
  locked: { opacity: 0.55 },
});
