import { useEffect } from 'react';
import { AppState } from 'react-native';

import { useLocation } from '@/stores/location';

/**
 * Au lancement : demande l'autorisation de localisation (si jamais demandée) et suit la position.
 * Au retour au premier plan : revérifie (l'autorisation a pu changer dans les Réglages).
 * En arrière-plan : coupe le suivi pour économiser la batterie (hors alerte active).
 */
export function useLocationBootstrap() {
  const { bootstrap, stopWatching } = useLocation();

  useEffect(() => {
    bootstrap();
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') bootstrap();
      else if (state === 'background') stopWatching();
    });
    return () => {
      sub.remove();
      stopWatching();
    };
  }, [bootstrap, stopWatching]);
}
