import type { LatLng } from '@proxiwatch/shared';
import * as Location from 'expo-location';
import { create } from 'zustand';

import { areaLabelFor } from '@/location/geocode';
import { distanceMeters } from '@/location/distance';

export type LocationPermission = 'undetermined' | 'granted' | 'denied';

/** Le nom du quartier n'est recalculé qu'après un déplacement de cette distance. */
const RELABEL_DISTANCE_M = 500;
/** Dernière position connue acceptée pour l'affichage immédiat : récente et assez précise. */
const LAST_KNOWN_MAX_AGE_MS = 2 * 60_000;
const LAST_KNOWN_REQUIRED_ACCURACY_M = 200;
/** Un point moins précis que le précédent n'est accepté que si le précédent a vieilli. */
const STALE_FIX_MS = 20_000;

type Fix = LatLng & { accuracyM: number | null; at: number };

type LocationState = {
  permission: LocationPermission;
  /** Faux si iOS/Android ne réafficheront plus la demande (il faut passer par les Réglages). */
  canAskAgain: boolean;
  /** Faux si l'utilisateur a choisi « position approximative » (iOS) / « approximative » (Android). */
  precise: boolean;
  /** Position locale de l'appareil — jamais envoyée au serveur hors alerte. */
  position: LatLng | null;
  /** Rayon d'incertitude du dernier point, en mètres. */
  accuracyM: number | null;
  areaLabel: string | null;
  /** Vérifie l'autorisation (la demande si jamais posée) puis suit la position. */
  bootstrap: () => Promise<void>;
  /** Redemande l'autorisation (ex. avant un SOS). Renvoie vrai si accordée. */
  request: () => Promise<boolean>;
  /** Arrête le suivi (app en arrière-plan). */
  stopWatching: () => void;
};

const toFix = (l: Location.LocationObject): Fix => ({
  lat: l.coords.latitude,
  lng: l.coords.longitude,
  accuracyM: l.coords.accuracy ?? null,
  at: l.timestamp,
});

const isPrecise = (res: Location.LocationPermissionResponse) =>
  (res.ios?.accuracy ?? 'full') === 'full' && (res.android?.accuracy ?? 'fine') === 'fine';

let subscription: Location.LocationSubscription | null = null;
let bootstrapping: Promise<void> | null = null;
let lastLabelledAt: LatLng | null = null;
let lastFix: Fix | null = null;

/** Garde le meilleur point : plus précis, ou plus récent quand l'ancien est périmé. */
const isBetter = (next: Fix, prev: Fix | null) => {
  if (!prev) return true;
  if (next.at - prev.at > STALE_FIX_MS) return true;
  return (next.accuracyM ?? Infinity) <= (prev.accuracyM ?? Infinity);
};

export const useLocation = create<LocationState>((set, get) => {
  const applyFix = (fix: Fix) => {
    if (!isBetter(fix, lastFix)) return;
    lastFix = fix;
    const position = { lat: fix.lat, lng: fix.lng };
    set({ position, accuracyM: fix.accuracyM });
    if (lastLabelledAt && distanceMeters(lastLabelledAt, position) < RELABEL_DISTANCE_M) return;
    lastLabelledAt = position;
    areaLabelFor(position).then((label) => label && set({ areaLabel: label }));
  };

  const startWatching = async () => {
    if (subscription) return;
    // 1. Affichage immédiat si iOS/Android a une position récente et précise en cache.
    Location.getLastKnownPositionAsync({
      maxAge: LAST_KNOWN_MAX_AGE_MS,
      requiredAccuracy: LAST_KNOWN_REQUIRED_ACCURACY_M,
    })
      .then((last) => last && applyFix(toFix(last)))
      .catch(() => {});
    // 2. Point GPS frais à haute précision (non bloquant).
    Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Highest })
      .then((loc) => applyFix(toFix(loc)))
      .catch(() => {});
    // 3. Suivi continu à haute précision : affine le point puis suit les déplacements.
    subscription = await Location.watchPositionAsync(
      { accuracy: Location.Accuracy.BestForNavigation, distanceInterval: 5, timeInterval: 3_000 },
      (loc) => applyFix(toFix(loc)),
    );
  };

  const applyPermission = async (res: Location.LocationPermissionResponse) => {
    set({ permission: res.status, canAskAgain: res.canAskAgain, precise: isPrecise(res) });
    if (res.status === Location.PermissionStatus.GRANTED) {
      await startWatching();
    } else {
      get().stopWatching();
      set({ position: null, accuracyM: null, areaLabel: null });
      lastLabelledAt = null;
      lastFix = null;
    }
  };

  return {
    permission: 'undetermined',
    canAskAgain: true,
    precise: true,
    position: null,
    accuracyM: null,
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
      // Au retour au premier plan, on repart d'un point frais.
      lastFix = null;
    },
  };
});

export const useHasLocationPermission = () => useLocation((s) => s.permission === 'granted');
