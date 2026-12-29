import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, layout, radii, shadows, spacing } from '@/theme';

import { Icon } from '../icons/Icon';
import { Text } from '../ui/Text';
import { TAB_ITEMS } from './tab-config';

/**
 * Menu flottant : barre blanche, rayon 30, à 16 px des bords et 24 px du bas.
 * Onglet actif foncé avec une pastille turquoise derrière l'icône.
 */
export function TabBar({ state, emitter, navigateToTab, insets }: BottomTabBarProps) {
  return (
    <View
      accessibilityRole="tablist"
      style={[styles.bar, { bottom: layout.tabBar.bottom + Math.max(insets.bottom - 20, 0) }]}
    >
      {state.routes.map((route, index) => {
        const item = TAB_ITEMS[route.name];
        if (!item) return null;
        const focused = state.index === index;
        const color = focused ? colors.text : colors.textMuted;

        const onPress = () => {
          const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) navigateToTab(route.key);
        };

        return (
          <Pressable
            key={route.key}
            onPress={onPress}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={item.label}
            style={styles.tab}
          >
            <View style={styles.iconBox}>
              <View style={[styles.pill, { backgroundColor: focused ? colors.tabPillActive : colors.tabPillInactive }]} />
              <Icon name={item.icon} size={26} color={color} strokeWidth={focused ? 2 : 1.8} />
            </View>
            <Text size="sm" weight={focused ? 'semibold' : 'medium'} color={color}>
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: layout.tabBar.inset,
    right: layout.tabBar.inset,
    height: layout.tabBar.height,
    backgroundColor: colors.surface,
    borderRadius: radii.tabBar,
    boxShadow: shadows.tabBar,
    flexDirection: 'row',
    alignItems: 'center',
  },
  tab: { flex: 1, alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.md },
  iconBox: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center' },
  pill: { position: 'absolute', left: -2, top: 8, width: 20, height: 20, borderRadius: 10 },
});
