import { router } from 'expo-router';
import { Alert } from 'react-native';

import { useAddGuardian } from '@/api/hooks/guardians';
import { GuardianForm } from '@/components/guardians/GuardianForm';
import { Button, OrDivider, Screen, ScreenHeader } from '@/components/ui';
import { spacing } from '@/theme';

export default function AddGuardianScreen() {
  const add = useAddGuardian();

  return (
    <Screen gap={spacing['2xl']}>
      <ScreenHeader title="Ajouter un gardien" subtitle="Prévenu si vous déclenchez une alerte" titleSize="3xl" />
      <Button
        label="Choisir dans mes contacts"
        variant="secondary"
        icon="contacts"
        onPress={() =>
          Alert.alert('Bientôt disponible', 'L’import depuis vos contacts arrive dans une prochaine version.')
        }
      />
      <OrDivider label="ou saisir ses coordonnées" />
      <GuardianForm
        submitLabel="Envoyer l’invitation"
        submitIcon="send"
        pending={add.isPending}
        error={add.isError ? 'L’invitation n’a pas pu être envoyée. Réessayez.' : null}
        note="Votre proche recevra une invitation par e-mail et devra l’accepter pour devenir gardien."
        onSubmit={(input) => add.mutate(input, { onSuccess: () => router.back() })}
      />
    </Screen>
  );
}
