import { useCallback } from 'react';
import { Alert, Linking } from 'react-native';

import { useLocation } from '@/stores/location';

/**
 * Le SOS exige la localisation : sans elle, impossible de prévenir les personnes à proximité
 * ni de partager la position avec les gardiens.
 * Renvoie une fonction à appeler quand l'utilisateur tente un SOS sans autorisation.
 */
export function useRequestLocationForSos() {
  const { canAskAgain, request } = useLocation();

  return useCallback(async () => {
    if (canAskAgain && (await request())) return;
    Alert.alert(
      'Localisation requise',
      'Pour lancer une alerte, ProxiWatch doit pouvoir partager votre position avec vos gardiens et les personnes à proximité. Activez la localisation dans les Réglages.\n\nEn cas d’urgence, appelez le 112.',
      [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Ouvrir les Réglages', onPress: () => Linking.openSettings() },
      ],
    );
  }, [canAskAgain, request]);
}
