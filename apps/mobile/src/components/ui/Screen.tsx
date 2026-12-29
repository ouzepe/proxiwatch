import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, layout, TAB_BAR_CLEARANCE } from '@/theme';

type Props = {
  children: ReactNode;
  /** Contenu défilant (par défaut) ou fixe. */
  scroll?: boolean;
  /** Réserve la place de la barre d'onglets flottante. */
  withTabBar?: boolean;
  background?: string;
  /** Écart vertical entre les blocs. */
  gap?: number;
  paddingX?: number;
  /** Supprime la marge haute (ex. écran avec image plein cadre). */
  edgeToEdgeTop?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
};

export function Screen({
  children,
  scroll = true,
  withTabBar = false,
  background = colors.background,
  gap = 0,
  paddingX = layout.screenPaddingX,
  edgeToEdgeTop = false,
  contentStyle,
}: Props) {
  const insets = useSafeAreaInsets();
  const padding: ViewStyle = {
    paddingTop: edgeToEdgeTop ? 0 : insets.top + layout.screenPaddingTop,
    paddingBottom: withTabBar ? TAB_BAR_CLEARANCE + insets.bottom : Math.max(insets.bottom, 20) + 12,
    paddingHorizontal: paddingX,
    gap,
  };

  if (!scroll) {
    return <View style={[styles.fill, { backgroundColor: background }, padding, contentStyle]}>{children}</View>;
  }
  return (
    <ScrollView
      style={[styles.fill, { backgroundColor: background }]}
      contentContainerStyle={[styles.grow, padding, contentStyle]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  grow: { flexGrow: 1 },
});
