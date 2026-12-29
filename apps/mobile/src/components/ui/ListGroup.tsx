import { Children, Fragment, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, radii, shadows, spacing } from '@/theme';

type Props = { children: ReactNode; paddingX?: number; paddingY?: number };

/** Carte blanche regroupant des lignes séparées par un filet. */
export function ListGroup({ children, paddingX = spacing['2xl'], paddingY = spacing.xs }: Props) {
  const items = Children.toArray(children).filter(Boolean);
  return (
    <View style={[styles.group, { paddingHorizontal: paddingX, paddingVertical: paddingY }]}>
      {items.map((child, i) => (
        <Fragment key={i}>
          {child}
          {i < items.length - 1 && <View style={styles.separator} />}
        </Fragment>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { backgroundColor: colors.surface, borderRadius: radii['3xl'], boxShadow: shadows.soft },
  separator: { height: 1, backgroundColor: colors.separator },
});
