import { Fragment } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, radii, spacing } from '@/theme';

import { Icon, type IconName } from '../icons/Icon';
import { Text } from '../ui';

export type AlertStatusItem = { icon: IconName; title: string; subtitle: string };

/** Liste « gardiens prévenus / rayon / position partagée » de l'écran d'alerte. */
export function AlertStatusList({ items }: { items: AlertStatusItem[] }) {
  return (
    <View style={styles.card}>
      {items.map((item, i) => (
        <Fragment key={item.title}>
          <View style={styles.row}>
            <Icon name={item.icon} size={22} color={colors.onDark} strokeWidth={1.8} />
            <View style={styles.texts}>
              <Text size="base" weight="semibold" color={colors.onDark}>
                {item.title}
              </Text>
              <Text size="sm" color={colors.onDark}>
                {item.subtitle}
              </Text>
            </View>
          </View>
          {i < items.length - 1 && <View style={styles.separator} />}
        </Fragment>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.alertOverlay.card,
    borderRadius: radii.card,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing['2xl'],
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, paddingVertical: spacing.lg },
  texts: { flex: 1 },
  separator: { height: 1, backgroundColor: colors.alertOverlay.separator },
});
