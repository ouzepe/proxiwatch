import { EMERGENCY_NUMBERS, missingReportInputSchema, type LatLng } from '@proxiwatch/shared';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

import { ApiError } from '@/api/client';
import { useCreateMissingReport } from '@/api/hooks/missing';
import { PhotoPickerButton } from '@/components/missing/PhotoPickerButton';
import { Button, FormAlert, Input, Screen, ScreenHeader, Text } from '@/components/ui';
import { positionOfAddress, streetLabelFor } from '@/location/geocode';
import { useLocation } from '@/stores/location';
import { colors, spacing } from '@/theme';
import { apiFieldErrors, errorMessage, zodFieldErrors, type FieldErrors } from '@/utils/form-errors';

type Form = {
  firstName: string;
  lastName: string;
  age: string;
  time: string;
  place: string;
  physical: string;
  extra: string;
};

const EMPTY: Form = { firstName: '', lastName: '', age: '', time: '', place: '', physical: '', extra: '' };

/** Champs de l'API → champs du formulaire, pour afficher l'erreur au bon endroit. */
const FIELD_OF: Record<string, keyof Form> = {
  firstName: 'firstName',
  lastName: 'lastName',
  age: 'age',
  lastSeenAt: 'time',
  lastSeenLabel: 'place',
  lastSeenPosition: 'place',
  physicalDescription: 'physical',
  extraInfo: 'extra',
};

/** « 09:15 » → aujourd'hui à 9 h 15, ou hier si l'heure n'est pas encore passée. */
function lastSeenFrom(time: string): string | null {
  const m = time.trim().match(/^([01]?\d|2[0-3])[:h.]?([0-5]\d)$/);
  if (!m) return null;
  const d = new Date();
  d.setHours(Number(m[1]), Number(m[2]), 0, 0);
  if (d.getTime() > Date.now()) d.setDate(d.getDate() - 1);
  return d.toISOString();
}

const remap = (errors: Record<string, string | undefined>): FieldErrors<keyof Form> => {
  const out: FieldErrors<keyof Form> = {};
  for (const [k, v] of Object.entries(errors)) {
    const field = FIELD_OF[k];
    if (field && v && !out[field]) out[field] = v;
  }
  return out;
};

export default function ReportMissingScreen() {
  const [photo, setPhoto] = useState<string | null>(null);
  const [form, setForm] = useState<Form>(EMPTY);
  const [errors, setErrors] = useState<FieldErrors<keyof Form>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);
  /** Adresse remplie depuis la position du téléphone : on garde les coordonnées exactes. */
  const [fromDevice, setFromDevice] = useState<{ label: string; position: LatLng } | null>(null);
  const devicePosition = useLocation((s) => s.position);
  const create = useCreateMissingReport();
  const set = (key: keyof Form) => (value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
    setFormError(null);
  };

  /** Remplit « Dernier lieu connu » avec l'adresse de la position actuelle. */
  const fillWithMyPosition = async () => {
    if (!devicePosition) {
      setErrors((e) => ({ ...e, place: 'Position indisponible : activez la localisation ou saisissez l’adresse' }));
      return;
    }
    setLocating(true);
    const label = await streetLabelFor(devicePosition);
    setLocating(false);
    const text = label ?? 'Ma position actuelle';
    setFromDevice({ label: text, position: devicePosition });
    set('place')(text);
  };

  /** Rien n'est diffusé tant que le formulaire n'est pas complet et que l'API n'a pas enregistré l'annonce. */
  const submit = async () => {
    if (create.isPending || locating) return;
    setFormError(null);
    const lastSeenAt = lastSeenFrom(form.time);
    const local: FieldErrors<keyof Form> = {};
    if (!form.time.trim()) local.time = 'Indiquez l’heure (ex. 09:15)';
    else if (!lastSeenAt) local.time = 'Heure invalide (ex. 09:15)';
    if (!form.age.trim()) local.age = 'Indiquez l’âge';

    // Position : l'adresse saisie, sinon la position actuelle du téléphone.
    let position: LatLng | null = null;
    if (fromDevice && form.place === fromDevice.label) position = fromDevice.position;
    else if (form.place.trim().length >= 3) {
      setLocating(true);
      position = await positionOfAddress(form.place.trim());
      setLocating(false);
      if (!position) local.place = 'Adresse introuvable : précisez la rue et la ville';
    }

    const input = {
      firstName: form.firstName,
      lastName: form.lastName.trim() || null,
      age: form.age.trim() ? Number(form.age) : Number.NaN,
      lastSeenAt: lastSeenAt ?? '',
      lastSeenLabel: form.place,
      lastSeenPosition: position ?? { lat: 0, lng: 0 },
      physicalDescription: form.physical,
      extraInfo: form.extra.trim() || null,
      photoUrl: photo,
    };
    const parsed = missingReportInputSchema.safeParse(input);
    const all = { ...(parsed.success ? {} : remap(zodFieldErrors<string>(parsed.error))), ...local };
    if (Object.keys(all).length > 0) {
      setErrors(all);
      setFormError('Vérifiez les champs en rouge avant de diffuser l’annonce.');
      return;
    }
    if (!photo) {
      const go = await new Promise<boolean>((resolve) =>
        Alert.alert('Publier sans photo ?', 'Une photo aide beaucoup les voisins à reconnaître la personne.', [
          { text: 'Ajouter une photo', style: 'cancel', onPress: () => resolve(false) },
          { text: 'Publier', onPress: () => resolve(true) },
        ]),
      );
      if (!go) return;
    }
    create.mutate(parsed.data!, {
      onSuccess: (report) => {
        router.replace({ pathname: '/disparitions/[id]', params: { id: report.id } });
      },
      onError: (err) => {
        if (err instanceof ApiError && Object.keys(err.fieldErrors).length) {
          setErrors(remap(apiFieldErrors<string>(err)));
          setFormError('Vérifiez les champs en rouge avant de diffuser l’annonce.');
        } else setFormError(errorMessage(err));
      },
    });
  };

  const pickPhoto = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8, allowsEditing: true, aspect: [3, 4] });
    if (!result.canceled) setPhoto(result.assets[0]?.uri ?? null);
  };

  return (
    <Screen gap={spacing['2xl']}>
      <ScreenHeader title="Signaler une disparition" subtitle="Diffusée aux utilisateurs à proximité" titleSize="3xl" />

      <View style={styles.form}>
        <PhotoPickerButton uri={photo} onPress={pickPhoto} />
        <View style={styles.grid}>
          <View style={styles.cell}>
            <Input label="Prénom" placeholder="Ex. : Rose" density="compact" value={form.firstName} onChangeText={set('firstName')} error={errors.firstName} />
          </View>
          <View style={styles.cell}>
            <Input label="Nom" placeholder="Ex. : Durand" density="compact" value={form.lastName} onChangeText={set('lastName')} error={errors.lastName} />
          </View>
          <View style={styles.cell}>
            <Input label="Âge" placeholder="Ex. : 82" density="compact" keyboardType="number-pad" maxLength={3} value={form.age} onChangeText={set('age')} error={errors.age} />
          </View>
          <View style={styles.cell}>
            <Input label="Heure de disparition" placeholder="09:15" density="compact" keyboardType="numbers-and-punctuation" maxLength={5} value={form.time} onChangeText={set('time')} error={errors.time} />
          </View>
        </View>
        <Input
          label="Dernier lieu connu"
          icon="pin"
          iconColor={colors.dangerStrong}
          placeholder="Rechercher une adresse"
          density="compact"
          value={form.place}
          onChangeText={set('place')}
          error={errors.place}
        />
        <Text size="sm" weight="semibold" color={colors.safeText} onPress={fillWithMyPosition}>
          {locating ? 'Localisation…' : 'Utiliser ma position actuelle'}
        </Text>
        <Input
          label="Description physique"
          placeholder="Taille, vêtements portés, signes distinctifs…"
          density="compact"
          multiline
          numberOfLines={3}
          value={form.physical}
          onChangeText={set('physical')}
          error={errors.physical}
        />
        <Input
          label="Informations complémentaires"
          placeholder="État de santé, lieux fréquentés…"
          density="compact"
          multiline
          numberOfLines={2}
          value={form.extra}
          onChangeText={set('extra')}
          error={errors.extra}
        />
      </View>

      <View style={styles.footer}>
        <Text size="xs" color={colors.textSecondary} align="center" lineHeight={1.4}>
          En cas de danger immédiat, appelez d’abord le {EMERGENCY_NUMBERS.police} ou le {EMERGENCY_NUMBERS.europe}.
        </Text>
        {formError && <FormAlert message={formError} />}
        <Button
          label={create.isPending ? 'Diffusion…' : locating ? 'Recherche de l’adresse…' : 'Diffuser l’annonce'}
          variant="danger"
          size="xl"
          icon="megaphone"
          elevated
          disabled={create.isPending || locating}
          onPress={submit}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.xl },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.lg },
  cell: { width: '47.5%', flexGrow: 1 },
  footer: { marginTop: 'auto', gap: spacing.ml },
});
