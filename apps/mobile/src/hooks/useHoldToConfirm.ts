import { useCallback } from 'react';
import { cancelAnimation, Easing, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

/**
 * Maintien prolongé : `progress` passe de 0 à 1 pendant `durationMs`.
 * Si le doigt est relâché avant la fin, la progression revient à 0 et rien n'est déclenché.
 * Après confirmation, la progression est remise à 0.
 */
export function useHoldToConfirm(durationMs: number, onConfirm: () => void) {
  const progress = useSharedValue(0);

  const start = useCallback(() => {
    progress.set(withTiming(1, { duration: durationMs * (1 - progress.get()), easing: Easing.linear }, (finished) => {
      if (finished) {
        scheduleOnRN(onConfirm);
        progress.set(0);
      }
    }));
  }, [durationMs, onConfirm, progress]);

  const cancel = useCallback(() => {
    cancelAnimation(progress);
    progress.set(withTiming(0, { duration: 200 }));
  }, [progress]);

  return { progress, start, cancel };
}
