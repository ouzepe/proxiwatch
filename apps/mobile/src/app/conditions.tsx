import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icons/Icon';
import { IconTile, ListGroup, ListRow, Screen, ScreenHeader, SectionTitle, Text } from '@/components/ui';
import { colors, radii, shadows, spacing } from '@/theme';

const LEGAL = [
  'ProxiWatch est éditée par [NOM DE LA SOCIÉTÉ], immatriculée au RCS de [VILLE] sous le numéro [NUMÉRO].',
  'Hébergement : [HÉBERGEUR], serveurs situés dans l’Union européenne.',
  'Contact : [ADRESSE E-MAIL]',
];

export default function TermsScreen() {
  return (
    <Screen gap={spacing.xl}>
      <ScreenHeader title="Conditions et mentions" titleSize="3xl" />

      <SectionTitle>Engagement citoyen</SectionTitle>
      <ListGroup paddingY={spacing.sm}>
        <ListRow
          alignTop
          paddingY={spacing.xl}
          title="Des alertes sincères"
          subtitle="Ne lancez une alerte que pour une situation réelle. Une fausse alerte peut entraîner des poursuites."
          subtitleLineHeight={1.45}
          leading={<IconTile icon="shieldCheck" tone="safe" />}
        />
        <ListRow
          alignTop
          paddingY={spacing.xl}
          title="Protection des données"
          subtitle="Votre position n’est partagée que pendant une alerte et supprimée 48 h après sa clôture."
          subtitleLineHeight={1.45}
          leading={<IconTile icon="lock" tone="info" />}
        />
      </ListGroup>

      <SectionTitle>Mentions légales</SectionTitle>
      <View style={styles.legal}>
        {LEGAL.map((line) => (
          <Text key={line} size="md" color={colors.textBody} lineHeight={1.5}>
            {line}
          </Text>
        ))}
      </View>

      <View style={styles.links}>
        <LegalLink label="Conditions générales d’utilisation" />
        <LegalLink label="Politique de confidentialité" />
      </View>

      <Text size="xs" color={colors.textSecondary} align="center" lineHeight={1.4}>
        ProxiWatch ne remplace pas les services d’urgence : en cas de danger, appelez le 112 ou le 17.
      </Text>
    </Screen>
  );
}

function LegalLink({ label }: { label: string }) {
  return (
    <View style={styles.link}>
      <ListRow title={label} paddingY={0} trailing={<Icon name="chevronRight" size={18} color={colors.textSecondary} />} onPress={() => {}} />
    </View>
  );
}

const styles = StyleSheet.create({
  legal: {
    backgroundColor: colors.surface,
    borderRadius: radii['3xl'],
    paddingVertical: spacing['3xl'],
    paddingHorizontal: spacing['2xl'],
    gap: spacing.lg,
    boxShadow: shadows.soft,
  },
  links: { gap: spacing.ml, marginTop: spacing.xs },
  link: { height: 52, borderRadius: radii.xl, backgroundColor: colors.surface, paddingHorizontal: spacing['2xl'], justifyContent: 'center' },
});
