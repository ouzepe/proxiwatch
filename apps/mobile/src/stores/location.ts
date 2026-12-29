import type { LatLng } from '@proxiwatch/shared';
import * as Location from 'expo-location';
import { create } from 'zustand';

import { areaLabelFor } from '@/location/geocode';
import { distanceMeters } from '@/location/distance';

export type LocationPermission = 'undetermined' | 'granted' | 'denied';

/** Le nom du quartier n'est recalculé qu'après un déplacement de cette distance. */
const RELABEL_DISTANCE_M = 500;

type LocationState = {
  permission: LocationPermission;
  /** Faux si iOS/Android ne réafficheront plus la demande (il faut passer par les Réglages). */
  canAskAgain: boolean;
  /** Position locale de l'appareil — jamais envoyée au serveur hors alerte. */
  position: LatLng | null;
  areaLabel: string | null;
  /** Vérifie l'autorisation (la demande si jamais posée) puis suit la position. */
  bootstrap: () => Promise<void>;
  /** Redemande l'autorisation (ex. avant un SOS). Renvoie vrai si accordée. */
  request: () => Promise<boolean>;
  /** Arrête le suivi (app en arrière-plan). */
  stopWatching: () => void;
};

const toLatLng = (l: Location.LocationObject): LatLng => ({ lat: l.coords.latitude, lng: l.coords.longitude });

let subscription: Location.LocationSubscription | null = null;
let bootstrapping: Promise<void> | null = null;
let lastLabelledAt: LatLng | null = null;

export const useLocation = create<LocationState>((set, get) => {
  /** Met à jour la position et, si on s'est assez déplacé, le nom du quartier. */
  const applyPosition = (position: LatLng) => {
    set({ position });
    if (lastLabelledAt && distanceMeters(lastLabelledAt, position) < RELABEL_DISTANCE_M) return;
    lastLabelledAt = position;
    areaLabelFor(position).then((label) => label && set({ areaLabel: label }));
  };

  const startWatching = async () => {
    if (subscription) return;
    // Affichage immédiat de la dernière position connue, si iOS/Android en a une.
    Location.getLastKnownPositionAsync()
      .then((last) => last && applyPosition(toLatLng(last)))
      .catch(() => {});
    // Puis suivi continu : la position arrive dès qu'elle est disponible, sans bloquer.
    subscription = await Location.watchPositionAsync(
      { accuracy: Location.Accuracy.Balanced, distanceInterval: 50, timeInterval: 10_000 },
      (loc) => applyPosition(toLatLng(loc)),
    );
  };

  const applyPermission = async (res: Location.LocationPermissionResponse) => {
    set({ permission: res.status, canAskAgain: res.canAskAgain });
    if (res.status === Location.PermissionStatus.GRANTED) {
      await startWatching();
    } else {
      get().stopWatching();
      set({ position: null, areaLabel: null });
      lastLabelledAt = null;
    }
  };

  return {
    permission: 'undetermined',
    canAskAgain: true,
    position: null,
    areaLabel: null,

    bootstrap: () => {
      // Une seule initialisation à la fois (lancement + retour au premier plan simultanés).
      bootstrapping ??= (async () => {
        try {
          let res = await Location.getForegroundPermissionsAsync();
          if (res.status === Location.PermissionStatus.UNDETERMINED && res.canAskAgain) {
            res = await Location.requestForegroundPermissionsAsync();
          }
          await applyPermission(res);
        } finally {
          bootstrapping = null;
        }
      })();
      return bootstrapping;
    },

    request: async () => {
      const res = await Location.requestForegroundPermissionsAsync();
      await applyPermission(res);
      return res.status === Location.PermissionStatus.GRANTED;
    },

    stopWatching: () => {
      subscription?.remove();
      subscription = null;
    },
  };
});

export const useHasLocationPermission = () => useLocation((s) => s.permission === 'granted');
