import { Text } from '../ui';
import { AvatarStack } from './AvatarStack';
import { SummaryCard } from './SummaryCard';

type Props = { activeCount: number; initials: string[]; onPress: () => void };

export function GuardiansSummaryCard({ activeCount, initials, onPress }: Props) {
  return (
    <SummaryCard label="Gardiens" onPress={onPress}>
      <Text size="2xl" weight="semibold">
        {activeCount} {activeCount > 1 ? 'actifs' : 'actif'}
      </Text>
      <AvatarStack initials={initials} />
    </SummaryCard>
  );
}
