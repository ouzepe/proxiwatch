import { EMERGENCY_NUMBERS } from '@proxiwatch/shared';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { PhotoPickerButton } from '@/components/missing/PhotoPickerButton';
import { Button, Input, Screen, ScreenHeader, Text } from '@/components/ui';
import { colors, spacing } from '@/theme';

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

export default function ReportMissingScreen() {
  const [photo, setPhoto] = useState<string | null>(null);
  const [form, setForm] = useState<Form>(EMPTY);
  const set = (key: keyof Form) => (value: string) => setForm((f) => ({ ...f, [key]: value }));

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
            <Input label="Prénom" placeholder="Ex. : Rose" density="compact" value={form.firstName} onChangeText={set('firstName')} />
          </View>
          <View style={styles.cell}>
            <Input label="Nom" placeholder="Ex. : Durand" density="compact" value={form.lastName} onChangeText={set('lastName')} />
          </View>
          <View style={styles.cell}>
            <Input label="Âge" placeholder="Ex. : 82" density="compact" keyboardType="number-pad" maxLength={3} value={form.age} onChangeText={set('age')} />
          </View>
          <View style={styles.cell}>
            <Input label="Heure de disparition" placeholder="09:15" density="compact" keyboardType="numbers-and-punctuation" maxLength={5} value={form.time} onChangeText={set('time')} />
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
        />
        <Input
          label="Description physique"
          placeholder="Taille, vêtements portés, signes distinctifs…"
          density="compact"
          multiline
          numberOfLines={3}
          value={form.physical}
          onChangeText={set('physical')}
        />
        <Input
          label="Informations complémentaires"
          placeholder="État de santé, lieux fréquentés…"
          density="compact"
          multiline
          numberOfLines={2}
          value={form.extra}
          onChangeText={set('extra')}
        />
      </View>

      <View style={styles.footer}>
        <Text size="xs" color={colors.textSecondary} align="center" lineHeight={1.4}>
          En cas de danger immédiat, appelez d’abord le {EMERGENCY_NUMBERS.police} ou le {EMERGENCY_NUMBERS.europe}.
        </Text>
        <Button label="Diffuser l’annonce" variant="danger" size="xl" icon="megaphone" elevated onPress={() => router.back()} />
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
