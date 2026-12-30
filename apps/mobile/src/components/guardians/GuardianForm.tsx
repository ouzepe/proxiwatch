import { guardianInputSchema, type Guardian, type GuardianInput } from '@proxiwatch/shared';
import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, radii, spacing } from '@/theme';

import { Icon, type IconName } from '../icons/Icon';
import { Button, Card, Chip, Input, Text, Toggle } from '../ui';

/** Liens proposés (la maquette « Ajouter un gardien »). */
const RELATIONS = ['Parent', 'Frère / sœur', 'Conjoint·e', 'Ami·e', 'Voisin·e', 'Autre'];

type Field = 'name' | 'relation' | 'email' | 'phone' | 'notifySms';

type Props = {
  /** Gardien existant (modification) ; absent pour un ajout. */
  initial?: Guardian;
  submitLabel: string;
  submitIcon?: IconName;
  pending?: boolean;
  /** Message sous le bouton (ex. erreur réseau). */
  error?: string | null;
  /** Texte d'aide au-dessus du bouton. */
  note?: string;
  onSubmit: (input: GuardianInput) => void;
  /** Contenu ajouté sous le bouton principal (ex. « Supprimer ce gardien »). */
  footer?: ReactNode;
};

function splitName(name: string): [string, string] {
  const [first = '', ...rest] = name.trim().split(/\s+/);
  return [first, rest.join(' ')];
}

/** Formulaire commun à l'ajout et à la modification d'un gardien. E-mail obligatoire, téléphone facultatif. */
export function GuardianForm({ initial, submitLabel, submitIcon, pending, error, note, onSubmit, footer }: Props) {
  const [initialFirst, initialLast] = splitName(initial?.name ?? '');
  const [firstName, setFirstName] = useState(initialFirst);
  const [lastName, setLastName] = useState(initialLast);
  const [relation, setRelation] = useState(initial?.relation ?? RELATIONS[0]!);
  const [email, setEmail] = useState(initial?.email ?? '');
  const [phone, setPhone] = useState(initial?.phone ?? '');
  const [notifyEmail, setNotifyEmail] = useState(initial?.notifyEmail ?? true);
  const [notifySms, setNotifySms] = useState(initial?.notifySms ?? false);
  const [smsTouched, setSmsTouched] = useState(initial !== undefined);
  const [submitted, setSubmitted] = useState(false);

  const relations = RELATIONS.includes(relation) ? RELATIONS : [relation, ...RELATIONS];
  const hasPhone = phone.trim().length > 0;

  const input = {
    name: `${firstName.trim()} ${lastName.trim()}`.trim(),
    relation,
    email: email.trim(),
    phone: hasPhone ? phone.trim() : null,
    notifySms: hasPhone && notifySms,
    notifyEmail,
  };
  const parsed = guardianInputSchema.safeParse(input);
  const errors: Partial<Record<Field, string>> = {};
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as Field;
      errors[key] ??= issue.message;
    }
  }
  const show = (field: Field) => (submitted ? errors[field] : undefined);

  const changePhone = (value: string) => {
    setPhone(value);
    // Premier numéro saisi : on propose les SMS, sauf si l'utilisateur les a déjà réglés.
    if (!smsTouched && value.trim().length > 0) setNotifySms(true);
  };

  const submit = () => {
    setSubmitted(true);
    if (parsed.success && !pending) onSubmit(parsed.data);
  };

  return (
    <View style={styles.root}>
      <View style={styles.grid}>
        <View style={styles.cell}>
          <Input
            label="Prénom"
            placeholder="Ex. : Marie"
            density="compact"
            autoCapitalize="words"
            textContentType="givenName"
            value={firstName}
            onChangeText={setFirstName}
            error={show('name')}
          />
        </View>
        <View style={styles.cell}>
          <Input
            label="Nom (facultatif)"
            placeholder="Ex. : Martin"
            density="compact"
            autoCapitalize="words"
            textContentType="familyName"
            value={lastName}
            onChangeText={setLastName}
          />
        </View>
      </View>

      <View style={styles.field}>
        <Text size="sm" weight="semibold" accessibilityRole="header">
          Lien avec vous
        </Text>
        <View style={styles.chips}>
          {relations.map((r) => (
            <Chip key={r} label={r} selected={r === relation} onPress={() => setRelation(r)} />
          ))}
        </View>
      </View>

      <View style={styles.field}>
        <Input
          label="E-mail *"
          icon="mail"
          placeholder="marie@email.com"
          density="compact"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          textContentType="emailAddress"
          value={email}
          onChangeText={setEmail}
          error={show('email')}
          accessibilityHint="Obligatoire"
        />
        {!show('email') && (
          <Text size="xs" color={colors.textSecondary}>
            Obligatoire : l’invitation et les alertes sont envoyées à cette adresse.
          </Text>
        )}
      </View>

      <Input
        label="Téléphone (facultatif)"
        icon="phone"
        placeholder="06 00 00 00 00"
        density="compact"
        keyboardType="phone-pad"
        textContentType="telephoneNumber"
        value={phone}
        onChangeText={changePhone}
        error={show('phone')}
      />

      <Card padding={spacing['2xl']} radius={radii['2xl']} style={styles.channels}>
        <Text size="sm" weight="semibold" style={styles.channelsTitle}>
          Comment le prévenir ?
        </Text>
        <View style={[styles.channel, styles.separator]}>
          <View style={styles.channelText}>
            <Text size="base" weight="semibold">
              Par e-mail
            </Text>
            <Text size="xs" color={colors.textSecondary}>
              Avec le lien de suivi de l’alerte
            </Text>
          </View>
          <Toggle value={notifyEmail} onValueChange={setNotifyEmail} accessibilityLabel="Prévenir par e-mail" />
        </View>
        <View style={styles.channel}>
          <View style={styles.channelText}>
            <Text size="base" weight="semibold" color={hasPhone ? colors.text : colors.textSecondary}>
              Par SMS
            </Text>
            <Text size="xs" color={colors.textSecondary}>
              {hasPhone ? 'Même sans l’application' : 'Ajoutez un numéro pour activer les SMS'}
            </Text>
          </View>
          <Toggle
            value={hasPhone && notifySms}
            onValueChange={(v) => {
              setSmsTouched(true);
              setNotifySms(v);
            }}
            disabled={!hasPhone}
            accessibilityLabel="Prévenir par SMS"
          />
        </View>
      </Card>

      <View style={styles.footer}>
        {note && (
          <View style={styles.note}>
            <Icon name="info" size={16} color={colors.textSecondary} />
            <Text size="xs" color={colors.textSecondary} lineHeight={1.4} style={styles.noteText}>
              {note}
            </Text>
          </View>
        )}
        {error && (
          <Text size="xs" color={colors.dangerText} align="center">
            {error}
          </Text>
        )}
        <Button
          label={pending ? 'Un instant…' : submitLabel}
          icon={submitIcon}
          size="xl"
          elevated
          disabled={pending}
          onPress={submit}
        />
        {footer}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flexGrow: 1, gap: spacing.xl },
  grid: { flexDirection: 'row', gap: spacing.lg },
  cell: { flex: 1, minWidth: 0 },
  field: { gap: spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  channels: { paddingTop: spacing.xs, paddingBottom: spacing.xs },
  channelsTitle: { paddingTop: spacing.lg },
  channel: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, paddingVertical: spacing.lg },
  separator: { borderBottomWidth: 1, borderBottomColor: colors.separator },
  channelText: { flex: 1, gap: spacing.xxs },
  footer: { marginTop: 'auto', gap: spacing.ml, paddingTop: spacing.md },
  note: { flexDirection: 'row', gap: spacing.md },
  noteText: { flex: 1 },
});
