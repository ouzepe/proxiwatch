import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { colors, shadows } from '@/theme';

import { Icon } from '../icons/Icon';

/** Balise centrale de l'écran d'alerte : cercles concentriques + repère de position. */
export function AlertBeacon() {
  const reduceMotion = useReducedMotion();
  const pulse = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) return;
    pulse.set(withRepeat(withTiming(1, { duration: 1600, easing: Easing.out(Easing.quad) }), -1, true));
  }, [pulse, reduceMotion]);

  const outerStyle = useAnimatedStyle(() => ({ transform: [{ scale: 1 + pulse.get() * 0.05 }] }));

  return (
    <Animated.View style={[styles.ring1, outerStyle]}>
      <View style={styles.ring2}>
        <View style={styles.core}>
          <Icon name="pin" size={44} color={colors.dangerStrong} />
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  ring1: {
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: colors.alertOverlay.halo1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring2: {
    width: 152,
    height: 152,
    borderRadius: 76,
    backgroundColor: colors.alertOverlay.halo2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  core: {
    width: 104,
    height: 104,
    borderRadius: 52,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: shadows.alertBadge,
  },
});
