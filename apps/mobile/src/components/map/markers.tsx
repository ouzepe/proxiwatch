import { StyleSheet, View } from 'react-native';

import { colors, shadows } from '@/theme';

/** Ma position : point bleu bordé de blanc avec halo. */
export function MyLocationMarker() {
  return <View style={styles.me} />;
}

/** Alerte SOS : point rouge entouré de deux halos. */
export function AlertMarker({ selected = false }: { selected?: boolean }) {
  return (
    <View style={[styles.alertHalo1, selected && styles.selected]}>
      <View style={styles.alertHalo2}>
        <View style={styles.alertDot} />
      </View>
    </View>
  );
}

/** Disparition : pastille orange dans un rond blanc. */
export function MissingMarker() {
  return (
    <View style={styles.missing}>
      <View style={styles.missingDot} />
    </View>
  );
}

const styles = StyleSheet.create({
  me: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.myLocation,
    borderWidth: 4,
    borderColor: colors.surface,
    boxShadow: `0 0 0 10px ${colors.myLocationHalo}`,
    margin: 10,
  },
  alertHalo1: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: colors.dangerHalo2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selected: { transform: [{ scale: 1.08 }] },
  alertHalo2: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.dangerHalo3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.danger,
    borderWidth: 4,
    borderColor: colors.surface,
  },
  missing: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: shadows.marker,
    margin: 6,
  },
  missingDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: colors.missing },
});
