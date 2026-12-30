import { useQuery } from '@tanstack/react-query';

import { useLocation } from '@/stores/location';

import { streetLabelFor } from './geocode';

/** ~11 m : une nouvelle adresse n'est cherchée qu'après un vrai déplacement. */
const round = (v: number) => Number(v.toFixed(4));

/** Adresse de ma position actuelle (géocodage inverse de l'appareil), mise à jour quand je me déplace. */
export function useStreetAddress() {
  const position = useLocation((s) => s.position);
  const lat = position ? round(position.lat) : null;
  const lng = position ? round(position.lng) : null;
  return useQuery({
    queryKey: ['address', lat, lng],
    queryFn: () => streetLabelFor({ lat: lat!, lng: lng! }),
    enabled: lat !== null && lng !== null,
    staleTime: Infinity,
    placeholderData: (previous) => previous,
  });
}
