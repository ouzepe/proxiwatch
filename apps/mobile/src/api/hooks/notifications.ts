import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { api } from '../endpoints';

const KEY = ['notifications'] as const;

export function useNotifications() {
  return useQuery({ queryKey: KEY, queryFn: api.notifications.list, refetchInterval: 60_000 });
}

export function useHasUnreadNotifications() {
  const { data } = useNotifications();
  return data?.some((n) => n.readAt === null) ?? false;
}

export function useMarkAllNotificationsRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.notifications.markAllRead,
    onSuccess: (data) => qc.setQueryData(KEY, data),
  });
}

export function useMarkNotificationRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.notifications.markRead,
    onSuccess: (data) => qc.setQueryData(KEY, data),
  });
}
