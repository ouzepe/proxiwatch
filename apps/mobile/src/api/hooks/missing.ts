import type { LatLng, MissingReportInput } from '@proxiwatch/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useSearchOrigin } from '@/location/useSearchOrigin';
import { useSettings } from '@/stores/settings';

import { api } from '../endpoints';

export function useMissingReports(scope: 'nearby' | 'all') {
  const origin = useSearchOrigin();
  const radiusKm = useSettings((s) => s.radiusKm);
  return useQuery({
    queryKey: ['missing', scope, origin.lat, origin.lng, radiusKm],
    queryFn: () => api.missing.list(scope, origin, radiusKm),
    placeholderData: (previous) => previous,
  });
}

export function useMissingReport(id: string) {
  const origin = useSearchOrigin();
  return useQuery({
    queryKey: ['missing', 'detail', id, origin.lat, origin.lng],
    queryFn: () => api.missing.get(id, origin),
    placeholderData: (previous) => previous,
  });
}

/** Publie une annonce (la photo locale est d'abord envoyée au serveur), puis rafraîchit les listes. */
export function useCreateMissingReport() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: MissingReportInput) => {
      const photoUrl = input.photoUrl ? await api.uploadImage(input.photoUrl) : null;
      return api.missing.create({ ...input, photoUrl });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['missing'] }),
  });
}

/** L'auteur indique que la personne est retrouvée (ou clôt l'annonce). */
export function useSetMissingStatus(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (status: 'found' | 'closed') => api.missing.setStatus(id, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['missing'] }),
  });
}

/** « Je l'ai vue » : prévient l'auteur de l'annonce. */
export function useReportSighting(id: string) {
  return useMutation({ mutationFn: (position: LatLng | null) => api.missing.reportSighting(id, position) });
}
