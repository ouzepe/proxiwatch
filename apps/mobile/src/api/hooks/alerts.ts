import { useQuery } from '@tanstack/react-query';

import { useSearchOrigin } from '@/location/useSearchOrigin';
import { useSettings } from '@/stores/settings';

import { api } from '../endpoints';

/** Alertes actives autour de ma position (ou de Paris si la localisation est refusée), dans mon rayon. */
export function useNearbyAlerts() {
  const origin = useSearchOrigin();
  const radiusKm = useSettings((s) => s.radiusKm);
  return useQuery({
    queryKey: ['alerts', 'nearby', origin.lat, origin.lng, radiusKm],
    queryFn: () => api.alerts.nearby(origin, radiusKm),
    placeholderData: (previous) => previous,
    refetchInterval: 30_000,
  });
}
