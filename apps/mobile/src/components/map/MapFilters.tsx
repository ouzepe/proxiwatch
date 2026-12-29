import { StyleSheet, View } from 'react-native';

import { colors, spacing } from '@/theme';

import { Chip } from '../ui';

export type MapFilter = 'all' | 'alerts' | 'missing';

const FILTERS: { value: MapFilter; label: string; dot?: string }[] = [
  { value: 'all', label: 'Tout' },
  { value: 'alerts', label: 'Alertes', dot: colors.danger },
  { value: 'missing', label: 'Disparitions', dot: colors.missing },
];

export function MapFilters({ value, onChange }: { value: MapFilter; onChange: (f: MapFilter) => void }) {
  return (
    <View style={styles.row}>
      {FILTERS.map((f) => (
        <Chip
          key={f.value}
          label={f.label}
          appearance="plain"
          dotColor={value === f.value ? undefined : f.dot}
          selected={value === f.value}
          onPress={() => onChange(f.value)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', gap: spacing.md } });
