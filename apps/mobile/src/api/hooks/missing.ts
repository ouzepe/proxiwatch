import { useQuery } from '@tanstack/react-query';

import { mockApi } from '../mock-api';

export function useMissingReports(scope: 'nearby' | 'all') {
  return useQuery({ queryKey: ['missing', scope], queryFn: () => mockApi.listMissing(scope) });
}

export function useMissingReport(id: string) {
  return useQuery({ queryKey: ['missing', 'detail', id], queryFn: () => mockApi.getMissing(id) });
}
