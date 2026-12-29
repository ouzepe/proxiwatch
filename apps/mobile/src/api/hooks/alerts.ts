import { useQuery } from '@tanstack/react-query';

import { mockApi } from '../mock-api';

export function useNearbyAlerts() {
  return useQuery({ queryKey: ['alerts', 'nearby'], queryFn: mockApi.listNearbyAlerts });
}
