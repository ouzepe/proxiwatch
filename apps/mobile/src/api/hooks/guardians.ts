import type { Guardian } from '@proxiwatch/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { mockApi } from '../mock-api';

const KEY = ['guardians'] as const;

export function useGuardians() {
  return useQuery({ queryKey: KEY, queryFn: mockApi.listGuardians });
}

/** Active / désactive un canal (SMS ou e-mail) avec mise à jour optimiste. */
export function useToggleGuardianChannel() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, channel, value }: { id: string; channel: 'notifySms' | 'notifyEmail'; value: boolean }) =>
      mockApi.updateGuardian(id, { [channel]: value }),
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
    mutationFn: mockApi.addGuardian,
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}
