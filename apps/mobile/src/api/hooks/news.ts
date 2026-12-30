import type { NewsItem, NewsShareInput } from '@proxiwatch/shared';
import { Alert } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useSearchOrigin } from '@/location/useSearchOrigin';
import { errorMessage } from '@/utils/form-errors';

import { api } from '../endpoints';

const KEY = ['news'] as const;

/** Actualités dans le rayon choisi par l'utilisateur. */
export function useNews(radiusKm: number) {
  const origin = useSearchOrigin();
  return useQuery({
    queryKey: [...KEY, radiusKm, origin.lat, origin.lng],
    queryFn: () => api.news.list(origin, radiusKm),
    placeholderData: (previous) => previous,
  });
}

/** Partage une info (la photo locale est d'abord envoyée au serveur), puis rafraîchit le fil. */
export function useShareNews() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: NewsShareInput) => {
      const photoUrl = input.photoUrl ? await api.uploadImage(input.photoUrl) : null;
      return api.news.share({ ...input, photoUrl });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

/** Enregistre ou retire une actualité : affichage immédiat, annulé si l'API refuse. */
export function useToggleNewsSaved() {
  const qc = useQueryClient();
  const patch = (id: string, saved: boolean) =>
    qc.setQueriesData<NewsItem[]>({ queryKey: KEY }, (list) => list?.map((n) => (n.id === id ? { ...n, saved } : n)));
  return useMutation({
    mutationFn: ({ id, saved }: { id: string; saved: boolean }) => api.news.setSaved(id, saved),
    onMutate: ({ id, saved }) => patch(id, saved),
    onError: (err, { id, saved }) => {
      patch(id, !saved);
      Alert.alert('Actualité non enregistrée', errorMessage(err));
    },
  });
}
