import { StyleSheet, View } from 'react-native';

import { colors, radii, shadows, spacing } from '@/theme';

import { IconButton } from '../ui';

type Props = {
  onZoomIn: () => void;
  onZoomOut: () => void;
  /** Recentrer sur ma position (masqué si la localisation est refusée). */
  onRecenter?: () => void;
};

/** Contrôles de la carte, sur le côté droit : zoom avant / arrière et recentrage. */
export function MapControls({ onZoomIn, onZoomOut, onRecenter }: Props) {
  return (
    <View style={styles.column}>
      <View style={styles.zoomGroup}>
        <IconButton icon="plus" accessibilityLabel="Zoomer" shadow={null} onPress={onZoomIn} />
        <View style={styles.separator} />
        <IconButton icon="minus" accessibilityLabel="Dézoomer" shadow={null} onPress={onZoomOut} />
      </View>
      {onRecenter && (
        <IconButton icon="locate" iconColor={colors.myLocation} accessibilityLabel="Recentrer sur ma position" onPress={onRecenter} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  column: { gap: spacing.md, alignItems: 'center' },
  zoomGroup: {
    backgroundColor: colors.surface,
    borderRadius: radii.pill,
    boxShadow: shadows.button,
    paddingVertical: spacing.xxs,
  },
  separator: { height: 1, marginHorizontal: spacing.md, backgroundColor: colors.separator },
});
