import type { Guardian, GuardianInput } from '@proxiwatch/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { api } from '../endpoints';

const KEY = ['guardians'] as const;

export function useGuardians() {
  return useQuery({ queryKey: KEY, queryFn: api.guardians.list });
}

/** Un gardien, lu dans la liste en cache. */
export function useGuardian(id: string) {
  return useQuery({
    queryKey: KEY,
    queryFn: api.guardians.list,
    select: (list) => list.find((g) => g.id === id) ?? null,
  });
}

/** Active / désactive un canal (SMS ou e-mail) avec mise à jour optimiste. */
export function useToggleGuardianChannel() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, channel, value }: { id: string; channel: 'notifySms' | 'notifyEmail'; value: boolean }) =>
      api.guardians.update(id, { [channel]: value }),
    onMutate: async ({ id, channel, value }) => {
      await qc.cancelQueries({ queryKey: KEY });
      const previous = qc.getQueryData<Guardian[]>(KEY);
      qc.setQueryData<Guardian[]>(KEY, (list) => list?.map((g) => (g.id === id ? { ...g, [channel]: value } : g)));
      return { previous };
    },
    onError: (_e, _v, ctx) => ctx?.previous && qc.setQueryData(KEY, ctx.previous),
    onSettled: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useAddGuardian() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: GuardianInput) => api.guardians.add(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useUpdateGuardian() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: GuardianInput }) => api.guardians.update(id, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

/** Supprime un gardien (retiré tout de suite de la liste, rétabli en cas d'erreur). */
export function useDeleteGuardian() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.guardians.remove(id),
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: KEY });
      const previous = qc.getQueryData<Guardian[]>(KEY);
      qc.setQueryData<Guardian[]>(KEY, (list) => list?.filter((g) => g.id !== id));
      return { previous };
    },
    onError: (_e, _v, ctx) => ctx?.previous && qc.setQueryData(KEY, ctx.previous),
    onSettled: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useResendGuardianInvite() {
  return useMutation({ mutationFn: (id: string) => api.guardians.resendInvite(id) });
}
