import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { mockApi } from '../mock-api';

const KEY = ['notifications'] as const;

export function useNotifications() {
  return useQuery({ queryKey: KEY, queryFn: mockApi.listNotifications });
}

export function useHasUnreadNotifications() {
  const { data } = useNotifications();
  return data?.some((n) => n.readAt === null) ?? false;
}

export function useMarkAllNotificationsRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: mockApi.markAllNotificationsRead,
    onSuccess: (data) => qc.setQueryData(KEY, data),
  });
}
